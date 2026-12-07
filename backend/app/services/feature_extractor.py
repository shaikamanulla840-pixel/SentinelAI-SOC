import math
import re
from collections import Counter
from typing import Iterable

from app.models.log_entry import LogEntry


SECURITY_KEYWORDS = {
    "failed": 0.25,
    "failure": 0.25,
    "authentication": 0.30,
    "unauthorized": 0.40,
    "permission": 0.30,
    "powershell": 0.40,
    "cmd.exe": 0.35,
    "encoded": 0.40,
    "download": 0.25,
    "upload": 0.25,
    "outbound": 0.30,
    "exfiltration": 0.50,
    "malware": 0.50,
    "ransomware": 0.60,
    "suspicious": 0.40,
}


SEVERITY_LEVELS = {
    "INFO": 0.25,
    "WARNING": 0.60,
    "ERROR": 0.85,
    "CRITICAL": 1.00,
}


COMMAND_PATTERN = re.compile(
    r"\bcommand=(?P<command>\S+)",
    re.IGNORECASE,
)


def calculate_message_length(message: str) -> float:
    return float(len(message))


def calculate_keyword_score(message: str) -> float:
    text = message.lower()

    score = sum(
        weight
        for keyword, weight in SECURITY_KEYWORDS.items()
        if keyword in text
    )

    return min(score, 1.0)


def calculate_severity_level(severity: str | None) -> float:
    if not severity:
        return 0.0

    return SEVERITY_LEVELS.get(
        severity.upper(),
        0.0,
    )


def extract_command(message: str) -> str | None:
    match = COMMAND_PATTERN.search(message)

    if not match:
        return None

    return match.group("command").lower()


def calculate_command_entropy(
    entries: Iterable[LogEntry],
) -> float:
    commands: list[str] = []

    for entry in entries:
        command = extract_command(entry.message)

        if command:
            commands.append(command)

    if not commands:
        return 0.0

    counts = Counter(commands)
    total = len(commands)

    entropy = 0.0

    for count in counts.values():
        probability = count / total
        entropy -= probability * math.log2(probability)

    return entropy


def calculate_exfiltration_risk(
    keyword_score: float,
    network_volume: float | None = None,
    network_volume_threshold: float | None = None,
) -> float:
    """
    Network-aware exfiltration detection.

    The current log-only pipeline does not yet have network
    volume data, so risk remains 0 until the PCAP pipeline
    provides network_volume and its threshold.
    """

    if (
        network_volume is not None
        and network_volume_threshold is not None
        and keyword_score > 0.5
        and network_volume > network_volume_threshold
    ):
        return 1.0

    return 0.0