# Full Stack Authentication Assessment

Full-stack authentication application built with **NestJS + MongoDB + JWT (`HttpOnly` cookie)** on the backend and **React + TypeScript + Vite + Tailwind CSS + React Hook Form + Zod + Axios** on the frontend.

## Projects & Documentation

- **Backend**: [backend/README.md](./backend/README.md) — NestJS REST API (`/api/v1`), Passport JWT (`access_token` HttpOnly cookie + Bearer fallback), bcrypt hashing, structured JSON logging, and centralized `HttpExceptionFilter`.
- **Frontend**: [frontend/README.md](./frontend/README.md) — Feature-based React SPA with React Router route guards, `AuthContext` session restoration via `/auth/me`, React Hook Form + Zod validation, and top-level `ErrorBoundary`.
- **API Docs**: [docs/API.md](./docs/API.md) and OpenAPI 3.0 spec [docs/openapi.yaml](./docs/openapi.yaml).
- **CI Workflows**: [backend-ci.yml](./.github/workflows/backend-ci.yml) and [frontend-ci.yml](./.github/workflows/frontend-ci.yml).
- **AI Notes**: [AI.md](./AI.md) — Summary of AI-assisted work, effective prompts, and rework.

## Quick Start

### Backend (`backend/`)

```powershell
cd backend
npm install
Copy-Item .env.example .env   # if .env does not exist
npm run start:dev
```

### Frontend (`frontend/`)

```powershell
cd frontend
npm install
Copy-Item .env.example .env   # if .env does not exist
npm run dev
```

Open `http://localhost:5173`.

## Per-Project Verification Commands

### Backend (`cd backend`)
- `npm run typecheck` — TypeScript check
- `npm run build` — Build NestJS output
- `npm test` — Jest unit tests
- `npm run test:e2e:auth` — Cookie-auth E2E tests
- `npm run ci` — Run all backend CI checks

### Frontend (`cd frontend`)
- `npm run typecheck` — Strict TypeScript check
- `npm run lint` — `oxlint` check
- `npm test` — Unit tests (`tests/*.test.ts`)
- `npm run build` — Production bundle build
- `npm run ci` — Run all frontend CI checks
