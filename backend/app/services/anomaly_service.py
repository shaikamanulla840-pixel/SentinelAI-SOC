from uuid import UUID

from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.ml.bff import BFFVector
from app.ml.isolation_forest import IsolationForestDetector
from app.ml.preprocessing import (
    build_feature_matrix,
    fit_scaler,
    transform_features,
)
from app.models.anomaly_feature import AnomalyFeature
from app.models.anomaly_result import AnomalyResult
from app.models.log_entry import LogEntry


def run_anomaly_detection(
    log_id: UUID,
    db: Session,
) -> int:
    # Get the parsed log entries for this uploaded log.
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

    # Get the behavioral features belonging to those entries.
    features = list(
        db.scalars(
            select(AnomalyFeature)
            .where(
                AnomalyFeature.log_entry_id.in_(entry_ids)
            )
        )
    )

    if not features:
        return 0

    # Keep feature ordering deterministic.
    feature_by_entry = {
        feature.log_entry_id: feature
        for feature in features
    }

    vectors: list[BFFVector] = []
    ordered_features: list[AnomalyFeature] = []

    for entry in entries:
        feature = feature_by_entry.get(entry.id)

        if feature is None:
            continue

        vectors.append(
            BFFVector(
                message_length=feature.message_length,
                keyword_score=feature.keyword_score,
                severity_level=feature.severity_level,
                command_entropy=feature.command_entropy,
                exfiltration_risk=feature.exfiltration_risk,
            )
        )

        ordered_features.append(feature)

    if not vectors:
        return 0

    # Build the BFF matrix.
    X = build_feature_matrix(vectors)

    # Fit preprocessing on this dataset for this initial
    # inference pipeline.
    scaler = fit_scaler(X)
    X_scaled = transform_features(X, scaler)

    # Run Isolation Forest.
    detector = IsolationForestDetector(
        n_estimators=200,
        random_state=42,
        contamination="auto",
    )

    detector.fit(X_scaled)

    predictions = detector.predict(X_scaled)

    # Make this operation idempotent.
    db.execute(
        delete(AnomalyResult).where(
            AnomalyResult.log_entry_id.in_(
                [feature.log_entry_id for feature in ordered_features]
            )
        )
    )

    for feature, prediction in zip(
        ordered_features,
        predictions,
    ):
        result = AnomalyResult(
            log_entry_id=feature.log_entry_id,
            is_anomaly=bool(prediction.is_anomaly),
            anomaly_score=prediction.anomaly_score,
            decision_score=prediction.decision_score,
            model_name="isolation_forest",
            model_version="v1",
        )

        db.add(result)

    db.commit()

    return len(predictions)