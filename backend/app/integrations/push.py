import logging
from typing import Protocol

log = logging.getLogger("snf.push")


class PushSender(Protocol):
    def send(self, push_token: str, title: str, body: str, data: dict) -> None: ...


class MockPushSender:
    """Mock FCM/APNs: chỉ log. Thay bằng Expo Push / FCM khi có thông tin."""

    def send(self, push_token: str, title: str, body: str, data: dict) -> None:
        log.info("[MOCK PUSH] %s: %s", push_token, title)


push_sender: PushSender = MockPushSender()
