import uuid
from datetime import datetime, timezone

from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.integrations.push import push_sender
from app.models.device import Device
from app.models.notification import Notification


def notify(
    db: Session, user_id: uuid.UUID, type: str, title: str, body: str,
    data: dict | None = None, dedupe_key: str | None = None,
) -> Notification | None:
    if dedupe_key and db.query(Notification.id).filter_by(dedupe_key=dedupe_key).first():
        return None
    n = Notification(user_id=user_id, type=type, title=title, body=body, data=data or {}, dedupe_key=dedupe_key)
    db.add(n)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        return None
    for d in db.query(Device).filter(Device.user_id == user_id, Device.push_token.is_not(None)):
        push_sender.send(d.push_token, title, body, n.data)
    return n


def mark_read(db: Session, user_id: uuid.UUID, nid: uuid.UUID | None = None) -> None:
    q = db.query(Notification).filter(Notification.user_id == user_id, Notification.read_at.is_(None))
    if nid is not None:
        q = q.filter(Notification.id == nid)
    q.update({Notification.read_at: datetime.now(timezone.utc)})
    db.commit()
