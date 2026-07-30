"""Health endpoint tests."""

from fastapi.testclient import TestClient

from sori import __version__


def test_health_check_returns_healthy(client: TestClient) -> None:
    """Health endpoint should return 200 with status healthy."""
    response = client.get("/api/v1/health")

    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["version"] == __version__
    assert "environment" in data
