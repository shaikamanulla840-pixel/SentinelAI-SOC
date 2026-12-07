import uuid
from datetime import datetime

from sqlalchemy import DateTime, Float, ForeignKey, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base


class AnomalyFeature(Base):
    __tablename__ = "anomaly_features"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    log_entry_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("log_entries.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
        index=True,
    )

    message_length: Mapped[float] = mapped_column(
        Float,
        nullable=False,
    )

    keyword_score: Mapped[float] = mapped_column(
        Float,
        nullable=False,
    )

    severity_level: Mapped[float] = mapped_column(
        Float,
        nullable=False,
    )

    command_entropy: Mapped[float] = mapped_column(
        Float,
        nullable=False,
    )

    exfiltration_risk: Mapped[float] = mapped_column(
        Float,
        nullable=False,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )
    