# Authentication API Documentation

Base URL (local development): `http://localhost:8000/api/v1`

OpenAPI 3.0 specification: [openapi.yaml](./openapi.yaml)

---

## Authentication & Security Model

- **Session transport**: HttpOnly cookie named `access_token`
  - Cookie attributes: `HttpOnly`, `SameSite=Lax`, `Path=/`, `Max-Age=<JWT_EXPIRES_IN_SECONDS>`, and `Secure` when `NODE_ENV=production`.
  - Browser clients must send requests with credentials enabled (`withCredentials: true` in Axios / `credentials: 'include'` in `fetch`).
  - Non-browser API clients may also pass `Authorization: Bearer <token>`.
- **CORS**: Configured for `CORS_ORIGIN` (defaults to `http://localhost:5173`) with `credentials: true`.
- **Request tracing**: Every response includes an `X-Request-Id` header. Error bodies contain only `status` and `message`; the request ID is available in the header and server logs.
- **Validation**: NestJS `ValidationPipe` runs globally with `whitelist: true`, `forbidNonWhitelisted: true`, and `transform: true`. Extra fields (such as `confirmPassword`) are rejected with `400 Bad Request`.

---

## Endpoints

### 1. Health Check

- **Method & Path**: `GET /api/v1`
- **Auth required**: No
- **Response (`200 OK`)**: `"Hello World!"`

---

### 2. Register User (`Signup`)

Creates a new user account, hashes the password with `bcrypt` (cost factor 12), sets the `access_token` HttpOnly cookie, and returns the sanitized user profile.

- **Method & Path**: `POST /api/v1/auth/signup`
- **Auth required**: No
- **Request Body (`application/json`)**:

| Field | Type | Rules |
|---|---|---|
| `name` | `string` | Trimmed, 3–100 characters |
| `email` | `string` | Trimmed, valid email, max 254 characters |
| `password` | `string` | 8–72 UTF-8 bytes, at least 1 letter, 1 number, and 1 special character |

```json
{
  "name": "Ada Lovelace",
  "email": "ada@example.com",
  "password": "Password1!"
}
```

- **Success Response (`201 Created`)**:
  - Sets `Set-Cookie: access_token=<jwt>; HttpOnly; SameSite=Lax; Path=/; Max-Age=900`

```json
{
  "success": true,
  "message": "Signup successful",
  "data": {
    "user": {
      "id": "67521f8a2b1c4d0012ab3456",
      "name": "Ada Lovelace",
      "email": "ada@example.com",
      "createdAt": "2026-12-05T20:00:00.000Z",
      "updatedAt": "2026-12-05T20:00:00.000Z"
    }
  }
}
```

- **Error Responses**:
  - `400 Bad Request` — Validation failure or disallowed extra properties
  - `409 Conflict` — `"An account with this email already exists"`

---

### 3. Authenticate User (`Signin`)

Verifies email and password, sets the `access_token` HttpOnly cookie, and returns the user profile.

- **Method & Path**: `POST /api/v1/auth/signin`
- **Auth required**: No
- **Request Body (`application/json`)**:

| Field | Type | Rules |
|---|---|---|
| `email` | `string` | Trimmed, valid email, max 254 characters |
| `password` | `string` | String, max 72 bytes |

```json
{
  "email": "ada@example.com",
  "password": "Password1!"
}
```

- **Success Response (`200 OK`)**:
  - Sets `Set-Cookie: access_token=<jwt>; HttpOnly; SameSite=Lax; Path=/; Max-Age=900`

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "67521f8a2b1c4d0012ab3456",
      "name": "Ada Lovelace",
      "email": "ada@example.com",
      "createdAt": "2026-12-05T20:00:00.000Z",
      "updatedAt": "2026-12-05T20:00:00.000Z"
    }
  }
}
```

- **Error Responses**:
  - `400 Bad Request` — Invalid email format or missing fields
  - `401 Unauthorized` — `"Invalid email or password"` (identical response for unknown email and wrong password)

---

### 4. Get Current Authenticated User

Restores and verifies the active session from the `access_token` HttpOnly cookie (or `Authorization: Bearer` header).

- **Method & Path**: `GET /api/v1/auth/me`
- **Auth required**: Yes (`access_token` cookie or Bearer JWT)
- **Success Response (`200 OK`)**:

```json
{
  "success": true,
  "message": "Authenticated user retrieved",
  "data": {
    "user": {
      "id": "67521f8a2b1c4d0012ab3456",
      "name": "Ada Lovelace",
      "email": "ada@example.com",
      "createdAt": "2026-12-05T20:00:00.000Z",
      "updatedAt": "2026-12-05T20:00:00.000Z"
    }
  }
}
```

- **Error Responses (`401 Unauthorized`)**:
  - Missing token: `{ "status": 401, "message": "Unauthorized" }`
  - Expired token: `{ "status": 401, "message": "Access token expired" }`
  - Malformed/invalid token: `{ "status": 401, "message": "Invalid access token" }`

---

### 5. Logout

Clears the `access_token` HttpOnly cookie.

- **Method & Path**: `POST /api/v1/auth/logout`
- **Auth required**: No (idempotent cookie clear)
- **Success Response (`200 OK`)**:

```json
{
  "success": true,
  "message": "Logout successful"
}
```

---

## Standard Error Envelope

All errors are formatted by `HttpExceptionFilter` to return `status` and `message` (while `X-Request-Id` is returned in response headers and logged server-side):

```json
{
  "status": 401,
  "message": "Invalid email or password"
}
```

`5xx` errors mask internal details behind `"message": "An unexpected error occurred."` while logging the full stack trace server-side against `requestId`.

---

## Quick `curl` Walkthrough

```bash
# Sign up and store cookie
curl -i -c cookies.txt -X POST http://localhost:8000/api/v1/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Ada Lovelace","email":"ada@example.com","password":"Password1!"}'

# Restore current user using stored HttpOnly cookie
curl -i -b cookies.txt http://localhost:8000/api/v1/auth/me

# Log out and clear cookie
curl -i -b cookies.txt -c cookies.txt -X POST http://localhost:8000/api/v1/auth/logout
```
