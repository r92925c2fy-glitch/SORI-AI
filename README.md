# SORI AI ERP

Enterprise AI Recruitment ERP — monorepo skeleton (Sprint 0).

## Architecture

| Layer | Stack |
|-------|-------|
| Frontend | Next.js 15, React, TypeScript, Tailwind CSS, shadcn/ui |
| Backend | FastAPI, Python 3.12, SQLAlchemy, Alembic |
| Database | PostgreSQL 16 |
| Patterns | Clean Architecture, DDD, SOLID, API-first, Repository Pattern, Event-driven |

## Repository Structure

```
.
├── backend/          # FastAPI application (Clean Architecture layers)
├── frontend/         # Next.js 15 App Router application
├── docker-compose.yml
├── .env.example
└── README.md
```

### Backend (`backend/`)

```
backend/
├── src/sori/
│   ├── main.py              # Application entrypoint & FastAPI factory
│   ├── core/                # Cross-cutting concerns (config, logging)
│   ├── api/                 # HTTP layer (routers, dependencies)
│   ├── domain/              # Domain entities & value objects (Sprint 1+)
│   ├── application/         # Use cases & application services (Sprint 1+)
│   ├── infrastructure/      # External adapters (DB, messaging, etc.)
│   └── schemas/             # Pydantic request/response models
├── alembic/                 # Database migrations
└── tests/                   # Pytest suite
```

### Frontend (`frontend/`)

```
frontend/
├── src/
│   ├── app/                 # Next.js App Router (layouts, pages)
│   ├── components/          # UI components (shadcn/ui)
│   └── lib/                 # Shared utilities
└── public/                  # Static assets
```

## Prerequisites

- [Docker](https://docs.docker.com/get-docker/) & Docker Compose
- [Python 3.12+](https://www.python.org/downloads/) (local backend development)
- [Node.js 20+](https://nodejs.org/) (local frontend development)

## Quick Start (Docker)

```bash
# 1. Copy environment template
cp .env.example .env

# 2. Start all services
docker compose up --build

# 3. Access applications
#    Frontend:  http://localhost:3000
#    API:       http://localhost:8000
#    OpenAPI:   http://localhost:8000/docs
#    ReDoc:     http://localhost:8000/redoc
```

## Local Development

### Backend

```bash
cd backend

# Create virtual environment
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate

# Install dependencies
pip install -e ".[dev]"

# Run development server (requires PostgreSQL)
uvicorn sori.main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev
```

### Database Migrations

```bash
cd backend

# Generate a new migration (after models are added in future sprints)
alembic revision --autogenerate -m "description"

# Apply migrations
alembic upgrade head
```

## API Documentation

OpenAPI is enabled by default:

- **Swagger UI:** `GET /docs`
- **ReDoc:** `GET /redoc`
- **OpenAPI JSON:** `GET /openapi.json`

Health check endpoint: `GET /api/v1/health`

## Environment Variables

See [`.env.example`](.env.example) for all supported variables.

## Sprint 0 Scope

This skeleton includes:

- Monorepo layout with `backend/` and `frontend/`
- FastAPI with Clean Architecture folder structure
- SQLAlchemy + Alembic wiring (no models yet)
- Next.js 15 with Tailwind CSS and shadcn/ui foundation
- Docker Compose for PostgreSQL, backend, and frontend
- ESLint and Prettier for the frontend

**Not included (future sprints):**

- Business domain modules
- Authentication (Supabase Auth)
- Database models & migrations

## License

Proprietary — SORI AI ERP. All rights reserved.
