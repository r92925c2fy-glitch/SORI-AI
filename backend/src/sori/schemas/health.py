"""Health check response schema."""

from typing import Literal

from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    """Standard health check response."""

    status: Literal["healthy", "degraded", "unhealthy"] = Field(
        description="Current application health status",
    )
    version: str = Field(description="Application version")
    environment: str = Field(description="Deployment environment")
