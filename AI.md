# AI Assistance & Engineering Notes

This document summarizes how AI assistance was used to build and refine this full-stack authentication project, which workflows were effective, and what required manual inspection, correction, or rework.

---

## 1. Parts of the Code That Were AI-Assisted

### Frontend (`frontend/`)
- **Project scaffolding & tooling**: Vite + React + TypeScript + Tailwind CSS setup, strict `tsconfig.app.json` configuration, and `oxlint` rules.
- **Shared HTTP & error infrastructure**: Axios client (`src/lib/axios.ts`) configured with `withCredentials: true` and a 401 session-invalidation hook, structured dev/error logging (`src/lib/logger.ts`), and user-facing error mapping (`src/lib/error-handling.ts`).
- **Authentication UI & validation**: Reusable UI primitives (`Button`, `Input`, `Alert`, `Loader`), form wrappers (`AuthLayout`, `FormInput`, `PasswordInput`), Zod schemas (`src/features/auth/schemas/auth.schema.ts`), and React Hook Form integration on `SigninPage` and `SignupPage`.
- **State management & route protection**: `AuthContext` / `AuthProvider` (`src/features/auth/context/AuthContext.tsx`) with `/auth/me` session restoration, `useAuth` hook, `ProtectedRoute` / `PublicOnlyRoute` guards (`RouteGuards.tsx`), top-level `ErrorBoundary`, and `DashboardPage`.
- **Frontend tests**: Node native test runner unit tests for Zod validation (`tests/auth.schema.test.ts`) and error mapping (`tests/error-handling.test.ts`).

### Backend Alignments & Hardening (`backend/`)
- **HttpOnly cookie authentication**: Updated `AuthController`, `JwtStrategy`, and `main.ts` to issue and verify `access_token` via HttpOnly cookies (`cookie-parser`), enable CORS with `credentials: true`, expose `/api/v1/auth/signin` and `/api/v1/auth/logout`, and omit raw JWTs from JSON responses.
- **Structured logging & error normalization**: Added JSON audit/failure logging in `AuthService`, `AuthController`, `JwtAuthGuard`, and `HttpExceptionFilter`, and standardized HTTP error responses to `{ status, message }`.
- **Backend tests**: Added unit tests (`auth.controller.spec.ts`, `jwt-auth.guard.spec.ts`) and cookie-auth E2E tests (`test/auth.e2e-spec.ts`).

### Documentation & CI/CD
- **API & project documentation**: `docs/API.md`, `docs/openapi.yaml`, `README.md`, `backend/README.md`, `frontend/README.md`, `.env.example` files, and this `AI.md`.
- **CI workflows**: Separate path-filtered GitHub Actions pipelines (`.github/workflows/backend-ci.yml` and `.github/workflows/frontend-ci.yml`).

---

## 2. Effective Prompts & Approaches

1. **Phased execution with explicit approval gates**
   - Breaking the frontend build into 6 distinct phases (Initialization → Shared Infrastructure → Auth UI → Auth Integration → Protected Routes & Dashboard → Testing & Refinement) prevented monolithic, hard-to-debug output and made each layer easy to verify with `tsc`, `oxlint`, and builds before moving forward.
2. **Specifying stack, architecture, and security constraints upfront**
   - Naming exact libraries (`react-hook-form`, `zod`, `axios`, `lucide-react`, `tailwindcss`), target folder layout, and non-negotiable security rules (HttpOnly cookies, `withCredentials: true`, no `localStorage`/`sessionStorage`, no `any`) kept the generated code consistent and maintainable.
3. **Contract-first verification against the real backend**
   - Instructing the AI to inspect the actual NestJS controllers, DTOs, strategies, and filters—and stop to report mismatches instead of guessing—surfaced real API differences before writing client integration code.
4. **Targeted refinement prompts**
   - Following up with focused instructions (such as splitting CI workflows per project, adding per-project npm commands, and trimming the error payload to `{ status, message }`) produced clean, localized changes.

---

## 3. What Had to Be Corrected or Reworked

1. **Backend-to-frontend API contract mismatches**
   - The initial NestJS backend used `/api`, `/auth/login`, Bearer tokens in the JSON body, no `/auth/logout` route, and no CORS configuration. Rather than adapting the frontend to insecure client-side token storage, the backend was updated to `/api/v1`, `/auth/signin`, `/auth/logout`, `HttpOnly` `access_token` cookies, and `CORS` with `credentials: true`.
2. **Backend port mismatch (`3000` vs `8000`)**
   - Initial frontend configuration and API docs assumed `http://localhost:3000/api/v1`, while `backend/.env` actually configured `PORT=8000`, causing `"Unable to reach the server"` errors in the browser. Updated `frontend/.env`, `frontend/.env.example`, `src/lib/axios.ts`, `docs/API.md`, and `docs/openapi.yaml` to `http://localhost:8000/api/v1`.
3. **Over-verbose HTTP error response body**
   - `HttpExceptionFilter` and `JwtAuthGuard` initially returned extra metadata fields (`code`, `error`, `requestId`, `requiresLogin`, `statusCode`, `timestamp`) in the JSON response body. Reworked `HttpExceptionFilter`, `JwtAuthGuard`, frontend `error-handling.ts` / `logger.ts`, tests, and OpenAPI docs so HTTP responses return `{ status, message }` while keeping `X-Request-Id` in response headers and detailed diagnostics in server logs.
4. **React Hook Form / React Compiler lint warning**
   - Using `watch('password')` in `SignupPage.tsx` triggered `oxlint`'s `react(incompatible-library)` warning. Replaced it with `useWatch({ control, name: 'password' })` to achieve zero warnings and zero errors.
5. **Pre-existing backend spec type errors & combined CI workflow**
   - Adding `npm run typecheck` (`tsc --noEmit`) to `backend/` exposed an outdated import path (`../../users/types/user-profile`) and incomplete `JwtPayload` fixtures in `src/auth/strategies/jwt.strategy.spec.ts`, which were fixed.
   - A single combined `.github/workflows/ci.yml` was split into separate path-filtered workflows (`backend-ci.yml` and `frontend-ci.yml`) with dedicated `typecheck` and `ci` scripts in each project's `package.json`.
6. **Live Chrome DevTools automation fallback**
   - Automated browser verification via `chrome-devtools` MCP could not attach without Chrome remote debugging enabled (`DevToolsActivePort` missing), so end-to-end verification relied on backend Jest + Supertest E2E tests, frontend Node unit tests, strict typechecks, and manual browser testing.
