from dataclasses import dataclass


@dataclass(frozen=True)
class RiskAssessment:
    risk_score: float
    priority: str


def normalize_anomaly_score(
    anomaly_score: float,
) -> float:
    """
    Convert the raw Isolation Forest anomaly score
    into a bounded 0-100 scale.

    This first implementation uses a conservative
    bounded transformation. It is not a calibrated
    probability.
    """

    # Raw scores around 0 are typical for the current
    # Isolation Forest decision function.
    score = max(0.0, min(1.0, anomaly_score))

    return score * 100.0


def calculate_risk(
    anomaly_score: float,
    severity_level: float,
    keyword_score: float,
    exfiltration_risk: float,
) -> RiskAssessment:

    anomaly_component = normalize_anomaly_score(
        anomaly_score
    )

    risk_score = (
        0.50 * anomaly_component
        + 20.0 * severity_level
        + 20.0 * keyword_score
        + 10.0 * exfiltration_risk
    )

    risk_score = max(
        0.0,
        min(100.0, risk_score),
    )

    if risk_score >= 80:
        priority = "CRITICAL"
    elif risk_score >= 60:
        priority = "HIGH"
    elif risk_score >= 30:
        priority = "MEDIUM"
    else:
        priority = "LOW"

    return RiskAssessment(
        risk_score=round(risk_score, 2),
        priority=priority,
    )