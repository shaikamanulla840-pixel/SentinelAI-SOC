import uuid
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.alert import Alert
from app.models.anomaly_feature import AnomalyFeature
from app.models.anomaly_result import AnomalyResult
from app.models.log_entry import LogEntry
from app.services.risk_engine import calculate_risk


def generate_alerts_for_log(
    log_id: UUID,
    db: Session,
) -> int:
    entries = list(
        db.scalars(
            select(LogEntry)
            .where(LogEntry.log_id == log_id)
            .order_by(LogEntry.timestamp)
        )
    )

    if not entries:
        return 0

    entry_ids = [entry.id for entry in entries]

    features = list(
        db.scalars(
            select(AnomalyFeature)
            .where(
                AnomalyFeature.log_entry_id.in_(entry_ids)
            )
        )
    )

    results = list(
        db.scalars(
            select(AnomalyResult)
            .where(
                AnomalyResult.log_entry_id.in_(entry_ids)
            )
        )
    )

    feature_by_entry = {
        feature.log_entry_id: feature
        for feature in features
    }

    result_by_entry = {
        result.log_entry_id: result
        for result in results
    }

    created_count = 0

    for entry in entries:
        feature = feature_by_entry.get(entry.id)
        result = result_by_entry.get(entry.id)

        if feature is None or result is None:
            continue

        risk = calculate_risk(
            anomaly_score=result.anomaly_score,
            severity_level=feature.severity_level,
            keyword_score=feature.keyword_score,
            exfiltration_risk=feature.exfiltration_risk,
        )

        # Only create an alert when the model actually
        # identifies the event as anomalous.
        if not result.is_anomaly:
            continue

        existing_alert = db.scalar(
            select(Alert).where(
                Alert.anomaly_result_id == result.id
            )
        )

        if existing_alert:
            continue

        alert = Alert(
            id=uuid.uuid4(),
            log_entry_id=entry.id,
            anomaly_result_id=result.id,
            title=f"Anomalous {entry.severity or 'UNKNOWN'} event detected",
            description=(
                f"SentinelAI detected anomalous activity for "
                f"user '{entry.user or 'unknown'}' on "
                f"host '{entry.host or 'unknown'}'. "
                f"Event: {entry.message}"
            ),
            risk_score=risk.risk_score,
            priority=risk.priority,
            status="open",
        )

        db.add(alert)
        created_count += 1

    db.commit()

    return created_count