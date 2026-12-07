from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends
from sqlalchemy import Integer, func, select
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.database.session import get_db
from app.models.alert import Alert
from app.models.anomaly_result import AnomalyResult
from app.models.anomaly_feature import AnomalyFeature
from app.models.incident import Incident
from app.models.log import Log
from app.models.log_entry import LogEntry
from app.models.user import User
from app.schemas.dashboard import (
    DashboardSummary,
    DashboardTimelinePoint,
    DashboardSeverityPoint,
    DashboardAlertPriorityPoint,
    DashboardUserRiskPoint,
    DashboardAlertPoint,
    DashboardIncidentPoint,
    DashboardHostPoint,
    DashboardPipelineStage,
)



router = APIRouter(
    prefix="/api/v1/dashboard",
    tags=["Dashboard"],
)


@router.get(
    "/summary",
    response_model=DashboardSummary,
)
def dashboard_summary(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    total_logs = db.scalar(
        select(func.count()).select_from(Log)
    ) or 0

    total_log_entries = db.scalar(
        select(func.count()).select_from(LogEntry)
    ) or 0

    total_anomalies = db.scalar(
        select(func.count())
        .select_from(AnomalyResult)
        .where(
            AnomalyResult.is_anomaly.is_(True)
        )
    ) or 0

    open_alerts = db.scalar(
        select(func.count())
        .select_from(Alert)
        .where(
            Alert.status == "open"
        )
    ) or 0

    open_incidents = db.scalar(
        select(func.count())
        .select_from(Incident)
        .where(
            Incident.status.in_(
                ["open", "in_progress"]
            )
        )
    ) or 0

    high_priority_alerts = db.scalar(
        select(func.count())
        .select_from(Alert)
        .where(
            Alert.priority == "HIGH",
            Alert.status == "open",
        )
    ) or 0

    critical_priority_alerts = db.scalar(
        select(func.count())
        .select_from(Alert)
        .where(
            Alert.priority == "CRITICAL",
            Alert.status == "open",
        )
    ) or 0

    return DashboardSummary(
        total_logs=total_logs,
        total_log_entries=total_log_entries,
        total_anomalies=total_anomalies,
        open_alerts=open_alerts,
        open_incidents=open_incidents,
        high_priority_alerts=high_priority_alerts,
        critical_priority_alerts=critical_priority_alerts,
    )

@router.get(
    "/timeline",
    response_model=list[DashboardTimelinePoint],
)
def dashboard_timeline(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    now = datetime.now(timezone.utc)
    start = now - timedelta(days=7)

    results = db.execute(
        select(
            LogEntry,
            AnomalyResult.is_anomaly,
            AnomalyResult.anomaly_score,
            Alert.id,
            Alert.title,
            Alert.priority,
            Alert.status,
        )
        .outerjoin(
            AnomalyResult,
            AnomalyResult.log_entry_id == LogEntry.id,
        )
        .outerjoin(
            Alert,
            Alert.log_entry_id == LogEntry.id,
        )
        .where(
            LogEntry.timestamp >= start,
        )
        .order_by(
            LogEntry.timestamp.desc(),
        )
        .limit(100)
    ).all()

    timeline = []

    for (
        entry,
        is_anomaly,
        anomaly_score,
        alert_id,
        alert_title,
        alert_priority,
        alert_status,
    ) in results:

        timeline.append(
            DashboardTimelinePoint(
                id=entry.id,
                timestamp=entry.timestamp or entry.created_at,
                severity=entry.severity,
                user=entry.user,
                host=entry.host,
                message=entry.message,
                is_anomaly=bool(is_anomaly),
                anomaly_score=anomaly_score,
                alert_id=alert_id,
                alert_title=alert_title,
                alert_priority=alert_priority,
                alert_status=alert_status,
            )
        )

    return timeline


    now = datetime.now(timezone.utc)
    start = now - timedelta(days=7)

    entries = list(
        db.scalars(
            select(LogEntry)
            .where(LogEntry.timestamp >= start)
            .order_by(LogEntry.timestamp.asc())
        )
    )

    anomaly_entry_ids = set(
        db.scalars(
            select(AnomalyResult.log_entry_id)
            .where(
                AnomalyResult.is_anomaly.is_(True)
            )
        )
    )

    alert_entry_ids = set(
        db.scalars(
            select(Alert.log_entry_id)
        )
    )

    buckets: dict[datetime, dict[str, int]] = {}

    for entry in entries:
        if entry.timestamp is None:
            continue

        timestamp = entry.timestamp.astimezone(timezone.utc)

        bucket = timestamp.replace(
            minute=0,
            second=0,
            microsecond=0,
        )

        if bucket not in buckets:
            buckets[bucket] = {
                "total_events": 0,
                "anomalies": 0,
                "alerts": 0,
            }

        buckets[bucket]["total_events"] += 1

        if entry.id in anomaly_entry_ids:
            buckets[bucket]["anomalies"] += 1

        if entry.id in alert_entry_ids:
            buckets[bucket]["alerts"] += 1

    return [
        DashboardTimelinePoint(
            timestamp=timestamp,
            total_events=values["total_events"],
            anomalies=values["anomalies"],
            alerts=values["alerts"],
        )
        for timestamp, values in sorted(buckets.items())
    ]

@router.get(
    "/severity",
    response_model=list[DashboardSeverityPoint],
)
def dashboard_severity(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    results = db.execute(
        select(
            LogEntry.severity,
            func.count(LogEntry.id),
        )
        .where(LogEntry.severity.is_not(None))
        .group_by(LogEntry.severity)
        .order_by(func.count(LogEntry.id).desc())
    ).all()

    return [
        DashboardSeverityPoint(
            severity=severity,
            count=count,
        )
        for severity, count in results
    ]

@router.get(
    "/alert-priority",
    response_model=list[DashboardAlertPriorityPoint],
)
def dashboard_alert_priority(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    results = db.execute(
        select(
            Alert.priority,
            func.count(Alert.id),
        )
        .where(Alert.priority.is_not(None))
        .group_by(Alert.priority)
        .order_by(func.count(Alert.id).desc())
    ).all()

    return [
        DashboardAlertPriorityPoint(
            priority=priority,
            count=count,
        )
        for priority, count in results
    ]

@router.get(
    "/user-risk",
    response_model=list[DashboardUserRiskPoint],
)
def dashboard_user_risk(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    results = db.execute(
        select(
            LogEntry.user,
            func.max(Alert.risk_score),
        )
        .join(
            Alert,
            Alert.log_entry_id == LogEntry.id,
        )
        .where(
            LogEntry.user.is_not(None),
            Alert.risk_score.is_not(None),
        )
        .group_by(
            LogEntry.user,
        )
        .order_by(
            func.max(Alert.risk_score).desc(),
        )
        .limit(10)
    ).all()

    return [
        DashboardUserRiskPoint(
            user=user,
            risk=float(risk),
        )
        for user, risk in results
    ]

@router.get(
    "/hosts",
    response_model=list[DashboardHostPoint],
)
def dashboard_hosts(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    results = db.execute(
        select(
            LogEntry.host,
            func.count(LogEntry.id),
        )
        .join(
            AnomalyResult,
            AnomalyResult.log_entry_id == LogEntry.id,
        )
        .where(
            LogEntry.host.is_not(None),
            AnomalyResult.is_anomaly.is_(True),
        )
        .group_by(
            LogEntry.host,
        )
        .order_by(
            func.count(LogEntry.id).desc(),
        )
        .limit(10)
    ).all()

    return [
        DashboardHostPoint(
            host=host,
            anomalies=count,
        )
        for host, count in results
    ]


@router.get("/activity-heatmap")
def dashboard_activity_heatmap(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    results = db.execute(
        select(
            func.extract("dow", LogEntry.timestamp).label("day_of_week"),
            func.extract("hour", LogEntry.timestamp).label("hour"),
            func.count(LogEntry.id).label("events"),
        )
        .where(LogEntry.timestamp.is_not(None))
        .group_by(
            func.extract("dow", LogEntry.timestamp),
            func.extract("hour", LogEntry.timestamp),
        )
        .order_by(
            func.extract("dow", LogEntry.timestamp),
            func.extract("hour", LogEntry.timestamp),
        )
    ).all()

    day_names = {
        0: "Sun",
        1: "Mon",
        2: "Tue",
        3: "Wed",
        4: "Thu",
        5: "Fri",
        6: "Sat",
    }

    return [
        {
            "hour": int(hour),
            "day": day_names.get(int(day_of_week), "Unknown"),
            "value": events,
        }
        for day_of_week, hour, events in results
    ]

@router.get("/pipeline")
def dashboard_pipeline(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    total_logs = db.scalar(
        select(func.count(LogEntry.id))
    ) or 0

    total_anomalies = db.scalar(
        select(func.count(AnomalyResult.id)).where(
            AnomalyResult.is_anomaly.is_(True)
        )
    ) or 0

    total_alerts = db.scalar(
        select(func.count(Alert.id))
    ) or 0

    return {
        "stages": [
            {
                "name": "Logs",
                "count": total_logs,
            },
            {
                "name": "Behavioral Features",
                "count": total_logs,
            },
            {
                "name": "Isolation Forest",
                "count": total_anomalies,
            },
            {
                "name": "Priority Engine",
                "count": total_alerts,
            },
            {
                "name": "Alerts",
                "count": total_alerts,
            },
        ],
        "stats": {
            "total_throughput": total_logs,
            "bff_reduction": None,
            "detection_rate": None,
            "latency_ms": None,
        },
    }


@router.get(
    "/recent-alerts",
    response_model=list[DashboardAlertPoint],
)
def recent_alerts(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    results = db.execute(
        select(
            Alert,
            LogEntry.timestamp,
            LogEntry.user,
            LogEntry.host,
            LogEntry.message,
        )
        .join(
            LogEntry,
            LogEntry.id == Alert.log_entry_id,
        )
        .order_by(
            Alert.created_at.desc()
        )
        .limit(10)
    ).all()

    return [
        DashboardAlertPoint(
            id=alert.id,
            title=alert.title,
            description=alert.description,
            risk_score=alert.risk_score,
            priority=alert.priority,
            status=alert.status,
            timestamp=timestamp or alert.created_at,
            user=user,
            host=host,
            message=message,
        )
        for alert, timestamp, user, host, message in results
    ]

@router.get(
    "/recent-incidents",
    response_model=list[DashboardIncidentPoint],
)
def recent_incidents(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    incidents = list(
        db.scalars(
            select(Incident)
            .order_by(
                Incident.created_at.desc()
            )
            .limit(10)
        )
    )

    return incidents




@router.get("/behavioral-analytics")
def dashboard_behavioral_analytics(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    result = db.execute(
        select(
            func.avg(AnomalyFeature.command_entropy),
            func.avg(AnomalyFeature.exfiltration_risk),
            func.avg(AnomalyResult.anomaly_score),
            func.count(AnomalyResult.id),
            func.sum(
                func.cast(
                    AnomalyResult.is_anomaly,
                    Integer,
                )
            ),
        )
        .join(
            AnomalyResult,
            AnomalyResult.log_entry_id == AnomalyFeature.log_entry_id,
        )
    ).one()

    (
        avg_command_entropy,
        avg_exfiltration_risk,
        avg_anomaly_score,
        total_results,
        anomaly_count,
    ) = result

    total_results = int(total_results or 0)
    anomaly_count = int(anomaly_count or 0)

    # Isolation Forest scores can be negative/positive,
    # so normalize them into a 0-100 visualization score.
    if avg_anomaly_score is None:
        isolation_forest_score = 0
    else:
        isolation_forest_score = max(
            0,
            min(
                100,
                float((avg_anomaly_score + 0.5) * 100),
            ),
        )

    # Behavioral Risk Index:
    # combines normalized behavioral features and anomaly activity.
    command_score = min(
        100,
        max(0, float(avg_command_entropy or 0)),
    )

    exfiltration_score = min(
        100,
        max(0, float(avg_exfiltration_risk or 0)),
    )

    anomaly_rate = (
        (anomaly_count / total_results) * 100
        if total_results
        else 0
    )

    behavioral_risk_index = (
        command_score * 0.30
        + exfiltration_score * 0.30
        + isolation_forest_score * 0.25
        + anomaly_rate * 0.15
    )

    return {
        "command_entropy": round(command_score, 2),
        "exfiltration_risk": round(exfiltration_score, 2),
        "isolation_forest_score": round(isolation_forest_score, 2),
        "behavioral_risk_index": round(
            behavioral_risk_index,
            2,
        ),
        "total_results": total_results,
        "anomaly_count": anomaly_count,
        "anomaly_rate": round(anomaly_rate, 2),
    }