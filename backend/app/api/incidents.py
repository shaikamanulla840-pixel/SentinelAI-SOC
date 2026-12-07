from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.database.session import get_db
from app.models.incident import Incident
from app.models.user import User
from app.schemas.incident import (
    IncidentResponse,
    IncidentUpdate,
)


router = APIRouter(
    prefix="/api/v1/incidents",
    tags=["Incidents"],
)


ALLOWED_STATUSES = {
    "open",
    "in_progress",
    "resolved",
}


@router.get(
    "",
    response_model=list[IncidentResponse],
)
def list_incidents(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    incidents = list(
        db.scalars(
            select(Incident)
            .order_by(Incident.created_at.desc())
        )
    )

    return incidents


@router.get(
    "/{incident_id}",
    response_model=IncidentResponse,
)
def get_incident(
    incident_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    incident = db.scalar(
        select(Incident).where(
            Incident.id == incident_id
        )
    )

    if incident is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Incident not found.",
        )

    return incident


@router.patch(
    "/{incident_id}",
    response_model=IncidentResponse,
)
def update_incident(
    incident_id: UUID,
    payload: IncidentUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    incident = db.scalar(
        select(Incident).where(
            Incident.id == incident_id
        )
    )

    if incident is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Incident not found.",
        )

    if (
        payload.status is not None
        and payload.status not in ALLOWED_STATUSES
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Invalid status. Allowed values: "
                "open, in_progress, resolved."
            ),
        )

    if payload.status is not None:
        incident.status = payload.status

    if payload.assigned_to is not None:
        user = db.scalar(
            select(User).where(
                User.id == payload.assigned_to
            )
        )

        if user is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Assigned user not found.",
            )

        if not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot assign incident to an inactive user.",
            )

        incident.assigned_to = user.id

    if payload.resolution_notes is not None:
        incident.resolution_notes = payload.resolution_notes

    db.commit()
    db.refresh(incident)

    return incident
