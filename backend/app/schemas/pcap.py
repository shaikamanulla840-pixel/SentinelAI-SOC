from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class PCAPUploadResponse(BaseModel):
    id: UUID
    original_filename: str
    file_size: int
    status: str
    source_type: str
    storage_key: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
