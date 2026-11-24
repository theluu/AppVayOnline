import hashlib
from dataclasses import asdict, dataclass
from typing import Protocol


@dataclass
class IdCardData:
    full_name: str
    dob: str
    gender: str
    id_number: str
    issue_date: str
    issue_place: str
    hometown: str
    address: str

    def to_dict(self) -> dict:
        return asdict(self)


class EkycProvider(Protocol):
    def extract_id(self, front: bytes, back: bytes) -> IdCardData: ...
    def face_match(self, selfie: bytes, id_front: bytes) -> float: ...


class MockEkycProvider:
    """Mock OCR CCCD + so khớp khuôn mặt."""

    def extract_id(self, front: bytes, back: bytes) -> IdCardData:
        digits = str(int(hashlib.sha256(front + back).hexdigest(), 16))[:10]
        return IdCardData(
            full_name="Nguyễn Văn A",
            dob="2000-02-01",
            gender="Nam",
            id_number="00" + digits,
            issue_date="2021-02-01",
            issue_place="Cục trưởng Cục Cảnh sát QLHC về TTXH",
            hometown="Hà Nội",
            address="TDP 1, Phường 1, Quận 1, TP. HCM",
        )

    def face_match(self, selfie: bytes, id_front: bytes) -> float:
        return 0.95 if selfie else 0.0


ekyc_provider: EkycProvider = MockEkycProvider()
