from dataclasses import dataclass

import numpy as np
from sklearn.ensemble import IsolationForest


@dataclass
class AnomalyPrediction:
    is_anomaly: bool
    anomaly_score: float
    decision_score: float


class IsolationForestDetector:
    def __init__(
        self,
        n_estimators: int = 200,
        random_state: int = 42,
        contamination: str | float = "auto",
    ):
        self.model = IsolationForest(
            n_estimators=n_estimators,
            random_state=random_state,
            contamination=contamination,
        )

    def fit(self, X: np.ndarray) -> None:
        self.model.fit(X)

    def predict(
        self,
        X: np.ndarray,
    ) -> list[AnomalyPrediction]:
        predictions = self.model.predict(X)
        decision_scores = self.model.decision_function(X)

        # sklearn's decision_function is higher for more
        # normal observations. Negating it gives a convenient
        # anomaly-oriented score where higher means more anomalous.
        anomaly_scores = -decision_scores

        return [
            AnomalyPrediction(
                is_anomaly=prediction == -1,
                anomaly_score=float(anomaly_score),
                decision_score=float(decision_score),
            )
            for prediction, anomaly_score, decision_score
            in zip(
                predictions,
                anomaly_scores,
                decision_scores,
            )
        ]