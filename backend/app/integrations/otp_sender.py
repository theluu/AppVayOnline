import logging
from typing import Protocol

log = logging.getLogger("snf.otp")


class OtpSender(Protocol):
    def send(self, phone: str, code: str, purpose: str) -> None: ...


class MockZaloOtpSender:
    """Mock: không gửi Zalo/SMS thật, chỉ log."""

    def send(self, phone: str, code: str, purpose: str) -> None:
        log.warning("[MOCK ZALO OTP] phone=%s purpose=%s code=%s", phone, purpose, code)


otp_sender: OtpSender = MockZaloOtpSender()
