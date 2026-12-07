import uuid
from uuid import UUID

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.database.session import get_db
from app.models.log import Log
from app.models.user import User
from app.schemas.log import LogUploadResponse
from app.services.log_processor import process_log
from app.services.storage import upload_bytes


router = APIRouter(
    prefix="/api/v1/logs",
    tags=["Logs"],
)


ALLOWED_EXTENSIONS = {
    ".log",
    ".txt",
    ".csv",
}


MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB


@router.post(
    "/upload",
    response_model=LogUploadResponse,
    status_code=status.HTTP_201_CREATED,
)
async def upload_log(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not file.filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Filename is required.",
        )

    filename = file.filename.strip()

    extension = ""
    if "." in filename:
        extension = "." + filename.rsplit(".", 1)[1].lower()

    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported log file type.",
        )

    data = await file.read()

    if not data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty.",
        )

    if len(data) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="File exceeds the 10 MB limit.",
        )

    log_id = uuid.uuid4()

    storage_key = (
        f"logs/{current_user.id}/{log_id}/{filename}"
    )

    try:
        upload_bytes(
            storage_key,
            data,
            file.content_type or "application/octet-stream",
        )

        log = Log(
            id=log_id,
            uploaded_by=current_user.id,
            original_filename=filename,
            storage_key=storage_key,
            file_size=len(data),
            status="queued",
            source_type="uploaded_file",
        )

        db.add(log)
        db.commit()
        db.refresh(log)

        return log

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to store uploaded log.",
        )
@router.post("/{log_id}/process")
def process_uploaded_log(
    log_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    log = db.get(Log, log_id)

    if not log:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Log not found.",
        )

    if log.uploaded_by != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to process this log.",
        )

    try:
        entry_count = process_log(log_id, db)

        return {
            "log_id": str(log_id),
            "status": "processed",
            "entries_created": entry_count,
        }

    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Log processing failed.",
        )