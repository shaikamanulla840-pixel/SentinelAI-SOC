from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.config import settings
from app.models.log import Log
from app.models.log_entry import LogEntry
from app.services.alert_service import generate_alerts_for_log
from app.services.anomaly_service import run_anomaly_detection
from app.services.feature_service import generate_features_for_log
from app.services.log_parser import parse_log_content
from app.services.storage import client


def process_log(log_id, db: Session) -> int:
    log = db.scalar(
        select(Log).where(Log.id == log_id)
    )

    if not log:
        raise ValueError("Log not found.")

    log.status = "processing"
    log.error_message = None
    db.commit()

    try:
        # 1. Retrieve uploaded log from object storage.
        response = client.get_object(
            settings.minio_bucket,
            log.storage_key,
        )

        try:
            content = response.read().decode("utf-8")
        finally:
            response.close()
            response.release_conn()

        # 2. Parse raw log content.
        parsed_entries = parse_log_content(content)

        # 3. Make processing idempotent.
        # Remove previously generated entries for this log.
        db.execute(
            delete(LogEntry).where(
                LogEntry.log_id == log.id
            )
        )

        # 4. Create LogEntry records.
        for entry in parsed_entries:
            db.add(
                LogEntry(
                    log_id=log.id,
                    timestamp=entry["timestamp"],
                    user=entry["user"],
                    host=entry["host"],
                    severity=entry["severity"],
                    message=entry["message"],
                )
            )

        db.commit()

        # 5. Generate behavioral features.
        generate_features_for_log(
            log_id=log.id,
            db=db,
        )

        # 6. Run Isolation Forest anomaly detection.
        run_anomaly_detection(
            log_id=log.id,
            db=db,
        )

        # 7. Generate risk-based alerts for detected anomalies.
        generate_alerts_for_log(
            log_id=log.id,
            db=db,
        )

        # 8. Mark the uploaded log as successfully processed.
        log = db.scalar(
            select(Log).where(Log.id == log_id)
        )

        if not log:
            raise ValueError("Log disappeared during processing.")

        log.status = "processed"
        log.error_message = None
        db.commit()

        return len(parsed_entries)

    except Exception as exc:
        db.rollback()

        log = db.scalar(
            select(Log).where(Log.id == log_id)
        )

        if log:
            log.status = "failed"
            log.error_message = str(exc)
            db.commit()

        raise