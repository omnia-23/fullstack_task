# Frontend — React Authentication App

React + TypeScript + Vite application using Tailwind CSS, React Router DOM, Axios (`withCredentials: true`), React Hook Form, Zod, and Lucide React.

## Setup

```bash
cd frontend
npm install
cp .env.example .env
```

`VITE_API_BASE_URL` defaults to `http://localhost:8000/api/v1` (matching `backend/.env` `PORT=8000`).

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Start Vite dev server (`http://localhost:5173`) |
| `npm run typecheck` | Run strict TypeScript check (`tsc -p tsconfig.app.json --noEmit`) |
| `npm run lint` | Run `oxlint` across `src/` and `tests/` |
| `npm test` | Run frontend unit tests (`tests/*.test.ts`) |
| `npm run build` | Run `tsc -b` and build production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run ci` | Run `typecheck`, `lint`, `test`, and `build` |

## Key Structure

- `src/app/` — Root `App.tsx`, `router.tsx`, `NotFoundPage.tsx`, `RouteErrorPage.tsx`
- `src/features/auth/` — `AuthContext`, `RouteGuards`, `SigninPage`, `SignupPage`, `authService`, `auth.schema.ts`
- `src/features/dashboard/` — Protected `DashboardPage`
- `src/components/` — Reusable UI primitives (`Button`, `Input`, `Alert`, `Loader`) and `ErrorBoundary`
- `src/lib/` — Configured Axios client (`axios.ts`), user-facing error mapper (`error-handling.ts`), and logger (`logger.ts`)
- `tests/` — Unit tests for Zod schemas and error mapping
