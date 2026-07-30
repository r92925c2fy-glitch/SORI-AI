"""Health check endpoint for load balancers and container orchestration."""

from fastapi import APIRouter

from sori import __version__
from sori.core.config import settings
from sori.schemas.health import HealthResponse

router = APIRouter()


@router.get("/health", response_model=HealthResponse)
async def health_check() -> HealthResponse:
    """Return application health status."""
    return HealthResponse(
        status="healthy",
        version=__version__,
        environment=settings.app_env,
    )
