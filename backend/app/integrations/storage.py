import uuid
from pathlib import Path

from app.config import get_settings


class FileStorage:
    """Lưu file local. Sau này thay bằng S3/MinIO cùng interface."""

    def __init__(self, root: str):
        self.root = Path(root)

    def save(self, prefix: str, data: bytes, ext: str = "bin") -> str:
        key = f"{prefix}/{uuid.uuid4().hex}.{ext.lstrip('.')}"
        path = self.root / key
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)
        return key

    def load(self, key: str) -> bytes:
        path = (self.root / key).resolve()
        if self.root.resolve() not in path.parents:
            raise FileNotFoundError(key)
        return path.read_bytes()


def get_storage() -> FileStorage:
    return FileStorage(get_settings().storage_dir)
