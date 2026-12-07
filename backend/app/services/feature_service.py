from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.models.anomaly_feature import AnomalyFeature
from app.models.log_entry import LogEntry

from app.services.feature_extractor import (
    calculate_command_entropy,
    calculate_exfiltration_risk,
    calculate_keyword_score,
    calculate_message_length,
    calculate_severity_level,
)


def generate_features_for_log(
    log_id,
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

    # Calculate user/session command entropy from
    # all entries belonging to this uploaded log.
    command_entropy = calculate_command_entropy(entries)

    # Make feature generation idempotent.
    db.execute(
        delete(AnomalyFeature).where(
            AnomalyFeature.log_entry_id.in_(
                [entry.id for entry in entries]
            )
        )
    )

    for entry in entries:
        keyword_score = calculate_keyword_score(
            entry.message
        )

        severity_level = calculate_severity_level(
            entry.severity
        )

        message_length = calculate_message_length(
            entry.message
        )

        exfiltration_risk = calculate_exfiltration_risk(
            keyword_score=keyword_score
        )

        feature = AnomalyFeature(
            log_entry_id=entry.id,
            message_length=message_length,
            keyword_score=keyword_score,
            severity_level=severity_level,
            command_entropy=command_entropy,
            exfiltration_risk=exfiltration_risk,
        )

        db.add(feature)

    db.commit()

    return len(entries)