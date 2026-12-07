from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class ThreatIndicatorCreate(BaseModel):
    indicator_type: str = Field(min_length=1, max_length=30)
    value: str = Field(min_length=1, max_length=500)
    threat_type: str | None = Field(default=None, max_length=100)
    severity: str = Field(default="medium", max_length=20)
    confidence: float = Field(default=0.0, ge=0.0, le=1.0)
    source: str = Field(default="manual", max_length=100)
    description: str | None = None
    is_active: bool = True


class ThreatIndicatorUpdate(BaseModel):
    indicator_type: str | None = Field(default=None, min_length=1, max_length=30)
    value: str | None = Field(default=None, min_length=1, max_length=500)
    threat_type: str | None = Field(default=None, max_length=100)
    severity: str | None = Field(default=None, max_length=20)
    confidence: float | None = Field(default=None, ge=0.0, le=1.0)
    source: str | None = Field(default=None, max_length=100)
    description: str | None = None
    is_active: bool | None = None


class ThreatIndicatorResponse(BaseModel):
    id: UUID
    indicator_type: str
    value: str
    threat_type: str | None
    severity: str
    confidence: float
    source: str
    description: str | None
    first_seen: datetime
    last_seen: datetime
    is_active: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
