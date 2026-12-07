from datetime import datetime, timezone
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.database.session import get_db
from app.models.threat_indicator import ThreatIndicator
from app.models.user import User
from app.schemas.threat_indicator import (
    ThreatIndicatorCreate,
    ThreatIndicatorResponse,
    ThreatIndicatorUpdate,
)

router = APIRouter(
    prefix="/api/v1/threat-intelligence",
    tags=["Threat Intelligence"],
)


@router.get("", response_model=list[ThreatIndicatorResponse])
def list_indicators(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = db.execute(
        select(ThreatIndicator).order_by(ThreatIndicator.created_at.desc())
    )
    return result.scalars().all()


@router.post(
    "",
    response_model=ThreatIndicatorResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_indicator(
    payload: ThreatIndicatorCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    existing = db.execute(
        select(ThreatIndicator).where(
            ThreatIndicator.indicator_type == payload.indicator_type,
            ThreatIndicator.value == payload.value,
        )
    ).scalar_one_or_none()

    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Threat indicator already exists.",
        )

    indicator = ThreatIndicator(
        indicator_type=payload.indicator_type,
        value=payload.value,
        threat_type=payload.threat_type,
        severity=payload.severity,
        confidence=payload.confidence,
        source=payload.source,
        description=payload.description,
        is_active=payload.is_active,
    )

    db.add(indicator)
    db.commit()
    db.refresh(indicator)

    return indicator


@router.get("/{indicator_id}", response_model=ThreatIndicatorResponse)
def get_indicator(
    indicator_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    indicator = db.get(ThreatIndicator, indicator_id)

    if indicator is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Threat indicator not found.",
        )

    return indicator


@router.patch("/{indicator_id}", response_model=ThreatIndicatorResponse)
def update_indicator(
    indicator_id: UUID,
    payload: ThreatIndicatorUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    indicator = db.get(ThreatIndicator, indicator_id)

    if indicator is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Threat indicator not found.",
        )

    updates = payload.model_dump(exclude_unset=True)

    for field, value in updates.items():
        setattr(indicator, field, value)

    indicator.last_seen = datetime.now(timezone.utc)

    db.commit()
    db.refresh(indicator)

    return indicator


@router.delete("/{indicator_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_indicator(
    indicator_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    indicator = db.get(ThreatIndicator, indicator_id)

    if indicator is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Threat indicator not found.",
        )

    db.delete(indicator)
    db.commit()

    return None
