# CFIT Full Project Audit Report

**Audit date:** 2026-12-04
**Project root:** `C:\CFIT`
**Audit scope:** Frontend, backend, database, APIs, authentication, authorization, security, project structure, build commands, tests, and missing/broken files
**Repository state during audit:** Existing worktree changes were preserved; no source files were modified or deleted.

## 1. Executive Summary

The CFIT project is only partially implemented. The frontend is a React prototype that contains extensive mock/local-storage behavior, and the Spring Boot backend is an unverified, incomplete integration. The two sides are not currently connected in the application flow.

### Overall Status

| Area | Status | Severity |
|---|---|---|
| Full audit instruction file | Missing | Blocker for instruction completeness |
| Frontend build | Failing | Critical |
| Frontend lint | Passes with 2 warnings | Low |
| Backend build/test | Not verifiable; Maven unavailable; source has probable compile defect | Critical |
| Frontend-backend integration | Not implemented | Critical |
| Authentication | Frontend is fake/local; backend is implemented but disconnected | Critical |
| Authorization | Backend has partial role enforcement; frontend role gates are local only | High |
| Database | H2 file database and JPA entities exist; no migrations or production database setup | High |
| APIs | Backend endpoints exist; frontend still uses deleted mock services | Critical |
| Tests | No test files found | High |
| Security configuration | Default secrets/password and insecure demo configuration | Critical |

**Primary blocker:** `src/services/mockService.ts` and `src/mock/seed.ts` are deleted but are still imported throughout the frontend. This prevents the frontend from compiling.

## 2. Audit Instruction Verification

The requested instruction file `CFIT_FULL_AUDIT.md` was not present in the project root or anywhere below `C:\CFIT`. Therefore, the document-specific instructions could not be read. The repository-wide audit was performed using the user's explicit requirements, and this limitation is recorded here.

## 3. Project Inventory

### Top-Level Project

- React/Vite frontend at project root
- Spring Boot backend under `backend/`
- Generated `dist/` output
- `node_modules/` dependencies
- Public assets under `public/`
- No Docker, CI workflow, Maven wrapper, migration configuration, or test suite found

### Frontend Files

The frontend contains:

- `src/App.tsx`
- `src/main.tsx`
- `src/routes/ProtectedRoute.tsx`
- `src/contexts/AuthContext.tsx`
- `src/contexts/useAuth.ts`
- `src/api/axiosInstance.ts`
- `src/api/cfitApi.ts`
- `src/hooks/useApiData.ts`
- Customer, administrator, authentication, layout, and common UI components
- `src/types/models.ts`
- `src/utils/format.ts`

### Backend Files

The backend contains:

- Spring Boot entry point
- Authentication controller, service, JWT filter/service, repository, and entity
- Administrator bootstrap
- Generic content controller and repository
- JPA content record entity
- H2 configuration
- Maven POM

No backend test source files or resource migration files were found.

## 4. Project Structure Findings

### Missing or Broken Files

1. **Critical:** `src/services/mockService.ts` is deleted from the worktree and does not exist.
2. **Critical:** `src/mock/seed.ts` is deleted from the worktree and does not exist.
3. **High:** `CFIT_FULL_AUDIT.md` is missing.
4. **High:** No test directories or test files exist for frontend or backend.
5. **Medium:** No `.env` file is present; only `.env.example` exists, which is expected in source control.
6. **Medium:** No Maven wrapper (`mvnw`, `mvnw.cmd`) exists.
7. **Medium:** No CI workflow, Docker setup, database migration setup, or deployment configuration exists.
8. **Low:** Generated `dist/` and `node_modules/` are present in the worktree and ignored by the current `.gitignore`.

### Git State Observations

The worktree showed:

- Deleted: `src/mock/seed.ts`
- Deleted: `src/services/mockService.ts`
- Untracked: `backend/` and several newly added frontend integration files

This state was not modified during the audit.

## 5. Frontend Audit

### Build Verification

`npm.cmd run build` was executed. The build fails.

Primary failures:

- Every import of `../../services/mockService` is unresolved.
- Secondary implicit-`any` errors occur because TypeScript cannot infer types when `mockService` is missing.

Affected areas include dashboards, feedback, issues, features, notifications, layout, and administration pages.

No output from Vite is reached because `tsc -b` fails first.

### Lint Verification

`npm.cmd run lint` completed successfully with exit code 0 and two warnings:

- React hook/compiler warning for `react-hook-form` usage in `FeedbackPages.tsx`
- Fast Refresh warning because `AuthContext.tsx` exports both a context and the `AuthProvider` component

### Authentication and Routing

- `AuthContext` does not call the backend.
- Login accepts any password of at least six characters and derives the role from whether the email contains `admin`.
- Registration creates a local user and permits selecting the administrator role in the UI.
- The authenticated user is stored only in `cfit_user` in LocalStorage.
- Logout removes the user but does not remove `cfit_token`.
- `ProtectedRoute` trusts the stored user object's role.
- This is suitable for a UI prototype but not for production authentication.

### State and Persistence

- Mock service imports remain in nearly every user-facing page.
- User-facing features are not wired to `useApiCollection`, `useApiResource`, or `cfitApi`.
- The frontend is therefore currently not an integrated full-stack application.
- File upload inputs are UI-only and do not upload a file.
- Search and filters are local when mock service calls compile, but do not use backend pagination or server filtering.

### API Client

`axiosInstance.ts`:

- Uses `VITE_API_BASE_URL`
- Falls back to `http://localhost:8080/api`
- Reads `cfit_token` and attaches a bearer token

`cfitApi.ts` defines create/update operations for feedback, issues, features, notifications, and users. However, no application page uses these methods; deleted `mockService` is still used instead.

`useApiData.ts` defines usable collection/resource hooks, but these are also not integrated into the pages.

### Frontend Security Observations

- Administrator status is chosen by the registration UI and is only a demo/local state.
- A client-only role check can be bypassed or manipulated through browser storage.
- There is no authenticated session validation in the frontend.
- Sensitive access must be enforced by the backend.
- `cfit_user` and `cfit_token` are stored in browser LocalStorage, making token theft through XSS possible.

## 6. Backend Audit

### Build/Test Verification

Maven was not available on `PATH`, and the backend has no Maven wrapper. `mvn test` could not be executed.

Java is installed, but dependencies cannot be compiled or resolved without Maven. The source also has a probable Java compile defect:

- In `ContentController.java`, `createNotification(...)` appears nested inside the `write(...)` method and inside an extra closing brace structure.
- The nesting should be reviewed and corrected during implementation.

Until the backend compile is verified, this finding remains confirmed by source review rather than a successful compiler run.

### Application Entry Point

`CfitBackendApplication.java` is present and should normally bootstrap Spring. No application tests exist.

### Authentication

Backend authentication includes:

- Registration endpoint
- Login endpoint
- BCrypt password hashing
- JWT issuance and parsing
- Active-account checking
- Administrator bootstrap

Backend validation is generally positive:

- Email format validation
- Password length and UTF-8 byte limit
- Duplicate email protection
- Reserved administrator email protection
- Generic invalid-login response

Issues:

- The default JWT secret is a committed, publicly known development value.
- The default administrator password is a committed known credential.
- Administrator bootstrap persists or creates the administrator using environment-backed defaults.
- The JWT subject is a database UUID and the account is looked up on every request.
- No refresh-token or logout/revocation mechanism is present.
- No login throttling, lockout, rate limiting, or audit logging is present.
- JWT expiration is 12 hours by default.

### Authorization

Spring Security:

- Permits `/api/auth/**` and `/error`
- Requires authentication for all other endpoints
- Disables CSRF because the session is stateless
- Uses bearer JWT authentication
- Uses `@EnableMethodSecurity`

Method security protects:

- General content updates
- User listing
- User status changes

Observations:

- Feedback/issue/feature creation is available to any authenticated account, including administrators.
- The generic content API is not fully collection-specific about role permissions.
- User status changes reject non-customer accounts.
- Record ownership is enforced for customer reads and notification reads.
- Feature records are readable by all authenticated users.
- The JWT filter ignores invalid tokens by clearing the security context.

### Data Validation

The generic content controller:

- Restricts patch fields
- Restricts create fields per collection
- Validates title, description, rating, status, priority, severity, and notification type
- Generates server-side IDs and ownership fields
- Prevents clients from setting owner/customer fields directly

Potential robustness issues:

- User-supplied patch values are not consistently type-checked before list or status casting.
- The update method stores issue history based on raw status values after validation.
- Malformed comments or history stored in JSON may cause runtime type errors.
- No schema migration or data migration mechanism protects evolving JSON structure.
- No request size limits, pagination, or sorting options are implemented for collections.

### API Surface

Authentication:

- `POST /api/auth/register`
- `POST /api/auth/login`

Collections:

- `GET /api/{collection}`
- `GET /api/{collection}/{id}`
- `POST /api/{collection}`
- `PATCH /api/{collection}/{id}`

Supported collection names:

- `feedback`
- `issues`
- `features`
- `notifications`

Additional endpoints:

- `POST /api/features/{id}/vote`
- `POST /api/notifications/{id}/read`
- `POST /api/notifications/read-all`
- `GET /api/users`
- `PATCH /api/users/{id}`

API issues:

- The generic collection routes create a broad API contract that can be difficult to secure and evolve.
- No explicit DTO classes exist for collection payloads.
- No OpenAPI/Swagger documentation exists.
- No exception response format is globally standardized.
- No pagination exists.
- No API integration tests exist.
- No CORS credential configuration is needed with bearer headers, but allowed patterns are broad and environment-dependent.

## 7. Database Audit

The project uses JPA entities with H2 file storage by default:

- `jdbc:h2:file:./data/cfit;MODE=PostgreSQL`
- H2 console disabled
- `spring.jpa.hibernate.ddl-auto=update`

Entities:

- `UserAccount`
- `ContentRecord`

Findings:

- H2 is usable for development but is not identified as the intended production database.
- The README does not document a production database deployment model.
- `ddl-auto=update` is unsafe as a production migration strategy.
- No Flyway or Liquibase migration scripts exist.
- Unique email constraint exists.
- Content records store JSON as a CLOB, without typed database columns.
- JSON type/shape validation is implemented only in application code.
- No indexes are defined beyond primary keys and unique constraints.
- No foreign key exists between `ContentRecord.ownerId` and `UserAccount.id`.
- Record IDs and collection names are not a unique composite key; ID uniqueness is global in the repository.
- No database seed/migration mechanism exists beyond administrator bootstrap.
- The data directory is not in `.gitignore`; runtime database files should not be committed.

## 8. Security Audit

### Critical Findings

1. **Committed default credentials**
   - `ADMIN_PASSWORD` defaults to `Admin123!`
   - `JWT_SECRET` defaults to a Base64 development secret

2. **Frontend authentication is not real authentication**
   - Any user with a valid email and 6-character password can become a UI customer or administrator based on email text.
   - LocalStorage role and user values can be modified in the browser.

3. **Frontend and backend integration is missing**
   - The application cannot compile, and it cannot perform real backend operations.

### High Findings

1. **No backend security test coverage**
2. **No rate limiting or brute-force protection**
3. **No refresh-token/revoke/logout flow**
4. **No security headers policy**
5. **No data migration or production database plan**
6. **No audit logging for administrator actions**

### Medium Findings

1. Broad CORS origin patterns default to localhost origins.
2. LocalStorage stores authentication state and can increase XSS impact.
3. No CSRF token is needed for pure bearer-token stateless authentication, but backend authorization must remain strict.
4. No API size limits or pagination are configured.
5. No centralized validation or error handling is present.

### Positive Security Controls

- BCrypt password hashing
- JWT signature verification
- Stateless server sessions
- Active-account checks
- Role-based method security for administrator operations
- Customer ownership filtering
- Server-side field allowlists
- Input validation on authentication and content payloads

## 9. Build and Test Matrix

| Check | Result |
|---|---|
| Frontend dependencies | Present under `node_modules/` |
| `npm.cmd run build` | Failed: missing mock service files |
| `npm.cmd run lint` | Passed with 2 warnings |
| Backend Maven test | Not executed: Maven absent and no Maven wrapper |
| Backend source compile | Not executable in this environment; source has probable nesting/brace compile defect |
| Frontend tests | None found |
| Backend tests | None found |
| E2E tests | None found |
| Security dependency scan | Not configured |
| CI build | Not configured |

## 10. Prioritized Findings

### Critical

- Restore or replace deleted mock service/seed modules and choose the final frontend data strategy.
- Make the frontend call the Spring Boot API and persist JWT authentication correctly.
- Fix/verify backend compilation.
- Remove or replace default JWT and administrator secrets.
- Integrate and test real authentication and authorization.

### High

- Add database migrations and production database configuration.
- Add backend unit, integration, security, and repository tests.
- Add frontend build tests and end-to-end role-flow tests.
- Implement server-side DTOs and centralized API error handling.
- Remove localStorage role trust and any administrator role registration UI.

### Medium

- Add pagination and filtering.
- Add rate limiting and login monitoring.
- Add security headers and content security policy.
- Add API documentation.
- Add CI builds for frontend and backend.
- Add Docker/deployment configuration.

### Low

- Address lint warnings.
- Improve HTML title and metadata.
- Remove unused assets and generated prototypes.
- Improve UI accessibility and modal behavior.

## 11. Completion Criteria

The project should not be considered complete until:

1. The frontend cleanly builds and passes lint.
2. The backend compiles and starts successfully.
3. All mock imports are removed or the mock mode is intentionally isolated.
4. Frontend authentication uses backend login and registration.
5. JWT storage and logout behavior are secure and consistent.
6. Administrator and customer routes are enforced by both frontend and backend.
7. Database migrations run cleanly on a fresh database.
8. API integration tests pass.
9. Security tests cover unauthorized, cross-user, and inactive-user access.
10. Frontend and backend test suites run in CI.

## 12. Final Audit Conclusion

CFIT currently represents a well-developed UI prototype and an independently present backend skeleton. It is not yet a working full-stack application:

- The frontend build is broken by deleted mock modules.
- The backend build cannot be run in the current environment and needs source verification.
- The frontend does not use the implemented backend APIs.
- Authentication is fake in the browser.
- Security defaults are unsuitable for production.
- Database migrations and automated tests are missing.

Implementation should begin only after approval, using the separate dependency-ordered plan in `CFIT_BUILD_PLAN.md`.
