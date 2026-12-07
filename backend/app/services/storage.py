from io import BytesIO

from minio import Minio

from app.config import settings


client = Minio(
    settings.minio_endpoint,
    access_key=settings.minio_access_key,
    secret_key=settings.minio_secret_key,
    secure=settings.minio_secure,
)


def ensure_bucket() -> None:
    if not client.bucket_exists(settings.minio_bucket):
        client.make_bucket(settings.minio_bucket)


def upload_bytes(
    object_name: str,
    data: bytes,
    content_type: str = "application/octet-stream",
) -> None:
    ensure_bucket()

    client.put_object(
        settings.minio_bucket,
        object_name,
        BytesIO(data),
        length=len(data),
        content_type=content_type,
    )


def delete_object(object_name: str) -> None:
    client.remove_object(
        settings.minio_bucket,
        object_name,
    )