# Backend Copilot Instructions

## Technology
- NestJS
- TypeScript
- MongoDB
- Mongoose
- JWT
- Passport
- bcrypt

## Architecture
- Follow NestJS modular architecture.
- Keep controllers responsible for HTTP handling.
- Keep business logic inside services.
- Use DTOs for request validation.
- Keep database operations inside the UsersService.
- Use dependency injection.

## Security
- Never store plain-text passwords.
- Hash passwords using bcrypt.
- Never return password hashes in API responses.
- Validate all incoming requests.
- Use JWT authentication guards for protected endpoints.
- Never hardcode secrets.
- Use environment variables.

## Code Quality
- Use strict TypeScript.
- Avoid unnecessary any types.
- Use meaningful names.
- Handle errors consistently.
- Keep functions focused and maintainable.
- Avoid unnecessary abstractions.

## Testing
- Write unit tests for services.
- Write integration tests for authentication endpoints.
- Cover successful and failed authentication scenarios.

## Important
- Do not implement unrelated features.
- Follow existing project conventions.
- Explain significant architectural decisions.
- Do not silently modify unrelated files.