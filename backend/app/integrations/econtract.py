import logging
import uuid
from typing import Protocol

log = logging.getLogger("snf.econtract")


class EContractProvider(Protocol):
    def sign(self, contract_code: str, signature_png: bytes, face_png: bytes) -> str: ...


class MockEContractProvider:
    def sign(self, contract_code: str, signature_png: bytes, face_png: bytes) -> str:
        ref = f"EC-{uuid.uuid4().hex[:16].upper()}"
        log.warning("[MOCK eCONTRACT] signed %s ref=%s", contract_code, ref)
        return ref


econtract_provider: EContractProvider = MockEContractProvider()
