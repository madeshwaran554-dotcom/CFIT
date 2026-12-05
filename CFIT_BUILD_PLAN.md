# CFIT Dependency-Ordered Full Build Plan

**Purpose:** Ordered implementation roadmap derived from `CFIT_AUDIT_REPORT.md`
**Current status:** Implementation not started
**Rule:** Execute stages in dependency order only after explicit approval.

## Execution Gates

### Gate 0 — Approvals and Environment Baseline

**Dependencies:** None

1. Approve the implementation scope.
2. Decide the target database: H2 for prototype or PostgreSQL for production.
3. Decide the frontend integration mode:
   - Remove mocks and use backend APIs, or
   - Keep mocks behind an explicit development flag.
4. Confirm required environment variables.
5. Confirm whether Maven wrapper and Docker support are required.

**Exit criteria:** Implementation assumptions are written and environment values are available.

---

## Phase 1 — Make the Repository Compilable

**Dependencies:** Gate 0

### 1. Restore or remove broken frontend imports

- Choose a compatibility mock service or replace all mock imports with API hooks.
- Restore `src/services/mockService.ts` and `src/mock/seed.ts` only if mock mode remains intentional.
- Remove the missing-module imports from the final integration path.
- Remove deleted-file references everywhere.

### 2. Verify the frontend baseline

- Run `npm.cmd run build`.
- Run `npm.cmd run lint`.
- Fix compilation errors before feature work.

### 3. Fix backend source syntax and compile structure

- Review `ContentController.write(...)` and `createNotification(...)`.
- Ensure all methods and braces are correctly nested.
- Add or restore a Maven wrapper if the project will standardize builds.
- Run backend compilation/tests.

**Exit criteria:** Frontend and backend compile independently.

---

## Phase 2 — Establish Configuration and Database Foundations

**Dependencies:** Phase 1

### 1. Replace unsafe configuration defaults

- Remove default JWT signing secret.
- Remove default administrator password.
- Require `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, database settings, and CORS settings in non-local environments.
- Provide safe local-only defaults if required.
- Add an environment variable template for backend settings.

### 2. Choose database architecture

- For prototype: retain H2 and document data location.
- For production: configure PostgreSQL dependencies and datasource settings.
- Add a database migration tool.
- Replace `spring.jpa.hibernate.ddl-auto=update` with migrations.
- Define typed schemas for user and content data instead of generic CLOB JSON where practical.

### 3. Add database migration baseline

- Create baseline schema for users and content records.
- Add indexes for collection name, owner ID, email, and lookup combinations.
- Add foreign-key strategy if JPA entities are normalized.

**Exit criteria:** Fresh database startup and reset procedures work repeatably.

---

## Phase 3 — Implement and Stabilize Authentication

**Dependencies:** Phase 2

### 1. Backend auth hardening

- Enforce unique normalized emails.
- Keep administrator bootstrap behind controlled configuration.
- Add login throttling/rate limiting.
- Add inactive-account login handling.
- Define token lifetime policy.
- Decide refresh-token support and logout/revocation behavior.
- Add security event logging.

### 2. Frontend auth integration

- Replace `AuthContext` mock login/register behavior with backend API calls.
- Remove administrator role selection from public registration.
- Store the JWT using a documented, threat-model-consistent strategy.
- Remove stale/invalid tokens on logout and authentication failure.
- Restore a session/user from backend or from a secure session endpoint.

### 3. Role routing

- Use backend role claims as the final authorization source.
- Retain frontend routing guards only as UX controls.
- Prevent public registration from creating administrator accounts.

**Exit criteria:** Customer and administrator login flows work end-to-end.

---

## Phase 4 — Replace Mock Features with API Features

**Dependencies:** Phases 2 and 3

### 1. Define stable API DTO contracts

- `UserResponse`
- `FeedbackCreateRequest`, `FeedbackResponse`, `FeedbackPatchRequest`
- `IssueCreateRequest`, `IssueResponse`, `IssuePatchRequest`
- `FeatureCreateRequest`, `FeatureResponse`, `FeaturePatchRequest`
- `NotificationResponse`
- Standardized error response

### 2. Integrate frontend pages

- Replace mock calls in customer dashboard and layout.
- Integrate feedback list/detail/create.
- Integrate issue list/detail/create.
- Integrate feature list/detail/create/voting.
- Integrate notifications and mark-read operations.
- Integrate administrator dashboards and management pages.
- Integrate customer status management.

### 3. Add server behavior

- Implement collection-specific endpoints rather than broad untyped routes if the contract remains too generic.
- Add pagination and filtering.
- Add ownership and role checks to every operation.
- Add server-generated timestamps and IDs.
- Remove client-controlled status/ownership fields where inappropriate.

**Exit criteria:** All feature workflows use the backend and no production page depends on `mockService`.

---

## Phase 5 — Backend API and Database Quality

**Dependencies:** Phase 4

### 1. Normalize content storage

- Decide whether JSON CLOB storage remains.
- If retained, add strict document schemas and migration/version fields.
- If replaced, add typed JPA entities and relationships.

### 2. Improve API behavior

- Centralized exception handler
- Consistent validation responses
- Pagination metadata
- Deterministic ordering
- Request limits
- Explicit status codes

### 3. API documentation

- Add OpenAPI configuration.
- Document auth requirements and payload schemas.
- Document collection and administrator permissions.

**Exit criteria:** API behavior is predictable and documented.

---

## Phase 6 — Security Hardening

**Dependencies:** Phases 3, 4, and 5

1. Tighten CORS and restrict allowed origins.
2. Configure security headers and CSP.
3. Ensure JWT secret validation and key length requirements.
4. Add authorization tests for customer cross-user access.
5. Add administrator-only endpoint tests.
6. Add inactive-user behavior tests.
7. Add login abuse/rate-limit tests.
8. Add dependency and secret scanning.
9. Add audit logs for administrator updates and account status changes.

**Exit criteria:** Security tests pass and no production credential defaults remain.

---

## Phase 7 — Automated Testing

**Dependencies:** Phase 6

### Backend Tests

- Authentication controller/service tests
- JWT service/filter tests
- Repository tests
- Feedback/issue/feature authorization tests
- Notification ownership tests
- Customer status management tests
- Database migration tests
- Fresh-database startup test

### Frontend Tests

- Login/register flows
- Protected route behavior
- Customer and administrator route separation
- Collection loading/error states
- Create/update/vote/notification workflows
- Form validation

### End-to-End Tests

- Customer registration and login
- Customer feedback/issue/feature lifecycle
- Administrator feedback and issue management
- Notification delivery and read state
- User activation/deactivation
- Unauthorized direct-route/API access

**Exit criteria:** Unit, integration, security, and representative E2E tests pass.

---

## Phase 8 — Build, Deployment, and Operations

**Dependencies:** Phase 7

1. Add CI build for frontend lint/build.
2. Add CI build/test for backend.
3. Add Maven wrapper or confirm Maven in CI.
4. Add Docker or a documented local orchestration setup.
5. Add environment-specific Spring profiles.
6. Add database migration execution to deployment.
7. Add production frontend environment configuration.
8. Add health checks and structured logs.
9. Add artifact/pipeline retention settings.
10. Document local startup and deployment commands.

**Exit criteria:** A clean checkout can build and run the full application in CI.

---

## Phase 9 — Cleanup and Verification

**Dependencies:** Phase 8

1. Remove unused React assets and prototype files.
2. Remove stale mock modules or isolate them behind an explicit mode.
3. Remove generated runtime database files from source state.
4. Resolve lint warnings.
5. Verify README setup steps against the real build.
6. Add a top-level root build script if appropriate.
7. Conduct a post-change audit and re-run security checks.

**Exit criteria:** User-facing features, builds, tests, security controls, deployment, and documentation are complete.

## Recommended Implementation Order Summary

1. Restore/replace broken frontend modules
2. Fix backend source and build tooling
3. Secure configuration and database foundations
4. Implement real backend auth
5. Integrate all frontend API flows
6. Harden authorization and data access
7. Add tests
8. Add CI and deployment
9. Final cleanup and verification
