from pydantic import BaseModel

from uuid import UUID


class DashboardSummary(BaseModel):
    total_logs: int
    total_log_entries: int
    total_anomalies: int
    open_alerts: int
    open_incidents: int
    high_priority_alerts: int
    critical_priority_alerts: int

from datetime import datetime

from pydantic import BaseModel


class DashboardTimelinePoint(BaseModel):
    id: UUID
    timestamp: datetime
    severity: str | None
    user: str | None
    host: str | None
    message: str
    is_anomaly: bool
    anomaly_score: float | None
    alert_id: UUID | None
    alert_title: str | None
    alert_priority: str | None
    alert_status: str | None

class DashboardSeverityPoint(BaseModel):
    severity: str
    count: int

class DashboardAlertPriorityPoint(BaseModel):
    priority: str
    count: int

class DashboardUserRiskPoint(BaseModel):
    user: str
    risk: float    

class DashboardAlertPoint(BaseModel):
    id: UUID
    title: str
    description: str
    risk_score: float
    priority: str
    status: str
    timestamp: datetime
    user: str | None
    host: str | None
    message: str        

class DashboardIncidentPoint(BaseModel):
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

class DashboardHostPoint(BaseModel):
    host: str
    anomalies: int    

class DashboardPipelineStage(BaseModel):
    name: str
    count: int


class DashboardPipelineStats(BaseModel):
    total_throughput: int
    bff_reduction: float | None
    detection_rate: float | None
    latency_ms: float | None    