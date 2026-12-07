import uuid
from uuid import UUID

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.database.session import get_db
from app.models.pcap import PCAP
from app.models.user import User
from app.schemas.pcap import PCAPUploadResponse
from app.services.storage import upload_bytes


router = APIRouter(
    prefix="/api/v1/pcaps",
    tags=["PCAP"],
)

ALLOWED_EXTENSIONS = {".pcap", ".pcapng"}
MAX_FILE_SIZE = 50 * 1024 * 1024


@router.post(
    "/upload",
    response_model=PCAPUploadResponse,
    status_code=status.HTTP_201_CREATED,
)
async def upload_pcap(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not file.filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A PCAP filename is required.",
        )

    filename = file.filename.strip()
    extension = (
        "." + filename.rsplit(".", 1)[1].lower()
        if "." in filename
        else ""
    )

    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only .pcap and .pcapng files are allowed.",
        )

    data = await file.read()

    if not data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The uploaded PCAP file is empty.",
        )

    if len(data) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="PCAP file exceeds the 50 MB limit.",
        )

    pcap_id = uuid.uuid4()

    storage_key = (
        f"pcaps/{current_user.id}/{pcap_id}/{filename}"
    )

    try:
        upload_bytes(
            storage_key,
            data,
            file.content_type or "application/octet-stream",
        )

        pcap = PCAP(
            id=pcap_id,
            uploaded_by=current_user.id,
            original_filename=filename,
            storage_key=storage_key,
            file_size=len(data),
            status="queued",
            source_type="uploaded_pcap",
        )

        db.add(pcap)
        db.commit()
        db.refresh(pcap)

        return pcap

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to store uploaded PCAP.",
        )


@router.get(
    "",
    response_model=list[PCAPUploadResponse],
)
def list_pcaps(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return (
        db.query(PCAP)
        .filter(PCAP.uploaded_by == current_user.id)
        .order_by(PCAP.created_at.desc())
        .all()
    )


@router.get(
    "/{pcap_id}",
    response_model=PCAPUploadResponse,
)
def get_pcap(
    pcap_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    pcap = db.get(PCAP, pcap_id)

    if pcap is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="PCAP not found.",
        )

    if pcap.uploaded_by != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have access to this PCAP.",
        )

    return pcap
