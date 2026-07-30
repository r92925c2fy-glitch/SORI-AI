# SORI AI ERP — Backend

FastAPI backend for the SORI AI ERP platform.

See the [root README](../README.md) for setup instructions.

## Structure

| Package | Responsibility |
|---------|----------------|
| `sori.core` | Configuration, logging, shared utilities |
| `sori.api` | HTTP routers, middleware, dependencies |
| `sori.domain` | Domain entities & business rules (future) |
| `sori.application` | Use cases & orchestration (future) |
| `sori.infrastructure` | Persistence, external services |
| `sori.schemas` | Pydantic API contracts |

## Commands

```bash
# Development server
uvicorn sori.main:app --reload

# Tests
pytest

# Lint
ruff check src tests
```
