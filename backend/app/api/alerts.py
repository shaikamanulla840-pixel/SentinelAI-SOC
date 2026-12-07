from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.database.session import get_db
from app.models.alert import Alert
from app.models.log_entry import LogEntry
from app.models.user import User
from app.schemas.alert import AlertResponse


router = APIRouter(
    prefix="/api/v1/alerts",
    tags=["Alerts"],
)


def build_alert_response(
    alert: Alert,
    log_entry: LogEntry | None,
) -> AlertResponse:
    return AlertResponse(
        id=alert.id,
        log_entry_id=alert.log_entry_id,
        anomaly_result_id=alert.anomaly_result_id,
        title=alert.title,
        description=alert.description,
        risk_score=alert.risk_score,
        priority=alert.priority,
        status=alert.status,
        created_at=alert.created_at,
        user=log_entry.user if log_entry else None,
        host=log_entry.host if log_entry else None,
        log_timestamp=log_entry.timestamp if log_entry else None,
        severity=log_entry.severity if log_entry else None,
        message=log_entry.message if log_entry else None,
    )


@router.get(
    "",
    response_model=list[AlertResponse],
)
def list_alerts(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    alerts = list(
        db.scalars(
            select(Alert)
            .order_by(Alert.created_at.desc())
        )
    )

    responses = []

    for alert in alerts:
        log_entry = db.scalar(
            select(LogEntry).where(
                LogEntry.id == alert.log_entry_id
            )
        )

        responses.append(
            build_alert_response(
                alert,
                log_entry,
            )
        )

    return responses


@router.get(
    "/{alert_id}",
    response_model=AlertResponse,
)
def get_alert(
    alert_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    alert = db.scalar(
        select(Alert).where(
            Alert.id == alert_id
        )
    )

    if alert is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Alert not found.",
        )

    log_entry = db.scalar(
        select(LogEntry).where(
            LogEntry.id == alert.log_entry_id
        )
    )

    return build_alert_response(
        alert,
        log_entry,
    )