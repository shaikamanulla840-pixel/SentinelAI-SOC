from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class AlertResponse(BaseModel):
    id: UUID
    log_entry_id: UUID
    anomaly_result_id: UUID

    title: str
    description: str
    risk_score: float
    priority: str
    status: str
    created_at: datetime

    # Related log-entry context
    user: str | None = None
    host: str | None = None
    log_timestamp: datetime | None = None
    severity: str | None = None
    message: str | None = None

    model_config = ConfigDict(from_attributes=True)