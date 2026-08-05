"""Version 1 API router — aggregates all v1 endpoint modules."""

from fastapi import APIRouter

from sori.api.v1.endpoints import health, jobs

api_v1_router = APIRouter()

api_v1_router.include_router(health.router, tags=["Health"])
api_v1_router.include_router(jobs.router)
