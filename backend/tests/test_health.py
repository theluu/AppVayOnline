from fastapi.testclient import TestClient

from app.errors import AppError


def test_health_returns_ok(client):
    r = client.get("/api/v1/health")
    assert r.status_code == 200
    assert r.json() == {"status": "ok"}


def test_app_error_shape(app):
    @app.get("/boom")
    def boom():
        raise AppError("X", "m", 418)

    r = TestClient(app).get("/boom")
    assert r.status_code == 418
    assert r.json() == {"error": {"code": "X", "message": "m"}}
