from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class IncidentResponse(BaseModel):
    id: UUID
    alert_id: UUID
    title: str
    description: str
    priority: str
    status: str
    assigned_to: UUID | None
    resolution_notes: str | None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class IncidentUpdate(BaseModel):
    status: str | None = None
    assigned_to: UUID | None = None
    resolution_notes: str | None = None