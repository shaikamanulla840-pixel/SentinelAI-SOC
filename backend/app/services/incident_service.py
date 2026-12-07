import uuid
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.alert import Alert
from app.models.incident import Incident
from app.models.log_entry import LogEntry


def generate_incidents_for_log(
    log_id: UUID,
    db: Session,
) -> int:
    # Get log entries belonging to this uploaded log.
    entry_ids = list(
        db.scalars(
            select(LogEntry.id)
            .where(LogEntry.log_id == log_id)
        )
    )

    if not entry_ids:
        return 0

    # Get alerts generated for those log entries.
    alerts = list(
        db.scalars(
            select(Alert)
            .where(
                Alert.log_entry_id.in_(entry_ids)
            )
        )
    )

    if not alerts:
        return 0

    created_count = 0

    for alert in alerts:
        # Prevent duplicate incidents.
        existing_incident = db.scalar(
            select(Incident).where(
                Incident.alert_id == alert.id
            )
        )

        if existing_incident:
            continue

        incident = Incident(
            id=uuid.uuid4(),
            alert_id=alert.id,
            title=f"Incident: {alert.title}",
            description=alert.description,
            priority=alert.priority,
            status="open",
            assigned_to=None,
            resolution_notes=None,
        )

        db.add(incident)
        created_count += 1

    db.commit()

    return created_count