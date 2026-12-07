from dataclasses import dataclass


@dataclass(frozen=True)
class BFFVector:
    message_length: float
    keyword_score: float
    severity_level: float
    command_entropy: float
    exfiltration_risk: float

    def to_list(self) -> list[float]:
        return [
            self.message_length,
            self.keyword_score,
            self.severity_level,
            self.command_entropy,
            self.exfiltration_risk,
        ]
    