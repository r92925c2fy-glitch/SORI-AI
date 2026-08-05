"""Application entrypoint.

Creates the FastAPI application, registers middleware, and mounts API routers.
OpenAPI documentation is enabled at /docs and /redoc.
"""

from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager

import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from sori import __version__
from sori.api.v1.router import api_v1_router
from sori.core.config import settings
from sori.core.logging import configure_logging, get_logger
from sori.infrastructure.persistence.session import dispose_engine, init_engine

logger = get_logger(__name__)


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncGenerator[None, None]:
    """Manage application startup and shutdown lifecycle."""
    configure_logging(settings.log_level)
    logger.info("Starting %s v%s [%s]", settings.app_name, __version__, settings.app_env)

    init_engine(settings.database_url)

    yield

    await dispose_engine()
    logger.info("Application shutdown complete")


def create_app() -> FastAPI:
    """Application factory — builds and configures the FastAPI instance."""
    app = FastAPI(
        title=settings.app_name,
        version=__version__,
        description="Enterprise AI Recruitment ERP API",
        openapi_url=settings.openapi_url,
        docs_url=settings.docs_url,
        redoc_url=settings.redoc_url,
        lifespan=lifespan,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(api_v1_router, prefix="/api/v1")

    return app


app = create_app()


def run() -> None:
    """CLI entrypoint for running the development/production server."""
    uvicorn.run(
        "sori.main:app",
        host=settings.backend_host,
        port=settings.backend_port,
        reload=settings.backend_reload,
        log_level=settings.log_level,
    )


if __name__ == "__main__":
    run()
