# Backend — NestJS Authentication API

NestJS REST API using MongoDB (Mongoose), Passport JWT (`access_token` HttpOnly cookie + Bearer fallback), bcrypt, structured JSON logging, and centralized `HttpExceptionFilter`.

API documentation: [../docs/API.md](../docs/API.md) | OpenAPI spec: [../docs/openapi.yaml](../docs/openapi.yaml)

## Setup

```bash
cd backend
npm install
cp .env.example .env
```

Set `MONGODB_URI` and a random `JWT_SECRET` (at least 32 characters) in `.env`. By default `PORT` is `8000` (or `3000` if unset) and `CORS_ORIGIN` defaults to `http://localhost:5173`.

## Commands

| Command | Purpose |
|---|---|
| `npm run start:dev` | Run NestJS in watch mode for local development |
| `npm run start` | Run NestJS once without watch |
| `npm run build` | Compile TypeScript build output into `dist/` |
| `npm run start:prod` | Run compiled production build (`node dist/main`) |
| `npm run typecheck` | Run TypeScript typecheck (`tsc --noEmit`) |
| `npm test` | Run Jest unit tests (`*.spec.ts`) |
| `npm run test:watch` | Run unit tests in watch mode |
| `npm run test:cov` | Run unit tests with coverage report |
| `npm run test:e2e:auth` | Run cookie-auth E2E suite (`test/auth.e2e-spec.ts`, no DB required) |
| `npm run test:e2e` | Run all E2E tests |
| `npm run format` | Format `src/` and `test/` with Prettier |
| `npm run ci` | Run `typecheck`, `build`, `test`, and `test:e2e:auth` |

## Endpoints (`/api/v1`)

- `GET /api/v1` — Health check
- `POST /api/v1/auth/signup` — Register user & set `access_token` HttpOnly cookie
- `POST /api/v1/auth/signin` — Authenticate user & set `access_token` HttpOnly cookie
- `POST /api/v1/auth/logout` — Clear `access_token` cookie
- `GET /api/v1/auth/me` — Get currently authenticated user profile
