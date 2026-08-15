import re
from datetime import datetime
from typing import Any


LOG_PATTERN = re.compile(
    r"^(?P<timestamp>\d{4}-\d{2}-\d{2} "
    r"\d{2}:\d{2}:\d{2})\s+"
    r"(?P<severity>[A-Za-z]+)\s+"
    r"user=(?P<user>\S+)\s+"
    r"host=(?P<host>\S+)\s+"
    r"(?P<message>.*)$"
)


def parse_log_line(line: str) -> dict[str, Any] | None:
    line = line.strip()

    if not line:
        return None

    match = LOG_PATTERN.match(line)

    if not match:
        return None

    data = match.groupdict()

    return {
        "timestamp": datetime.strptime(
            data["timestamp"],
            "%Y-%m-%d %H:%M:%S",
        ),
        "user": data["user"],
        "host": data["host"],
        "severity": data["severity"].upper(),
        "message": data["message"],
    }


def parse_log_content(content: str) -> list[dict[str, Any]]:
    entries: list[dict[str, Any]] = []

    # Remove UTF-8 BOM if present.
    content = content.lstrip("\ufeff")

    for line in content.splitlines():
        parsed = parse_log_line(line)

        if parsed is not None:
            entries.append(parsed)

    return entries