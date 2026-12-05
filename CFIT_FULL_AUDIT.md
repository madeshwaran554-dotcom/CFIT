# CFIT – COMPLETE FULL STACK APPLICATION MASTER BUILD PROMPT

## ROLE
Act as a Senior Full Stack Software Architect, Java Spring Boot Developer, React TypeScript Developer, PostgreSQL Database Engineer, Security Engineer, QA Automation Engineer, and DevOps Engineer.

Your responsibility is to transform my existing CFIT repository into a fully functional, secure, tested, production-ready full-stack application.

# PROJECT INFORMATION
Project Name: CFIT

Full Name: Customer Feedback & Issue Tracking System

Project Location: C:\CFIT

Frontend:

- React
- TypeScript
- Vite
- HTML
- CSS
- Axios
Backend:

- Java 21
- Spring Boot
- Spring Security
- Spring Data JPA
- Maven
Database:

- PostgreSQL
- Flyway Database Migration
API:

- REST API
- JSON
- JWT Authentication
Testing:

- JUnit 5
- Mockito
- Spring Boot Test
- Postman
- Frontend testing tools appropriate to the existing project

# MAIN OBJECTIVE
Build a complete application where:

1. Customers can register and log in.
2. Customers can submit feedback.
3. Customers can report issues.
4. Customers can create feature requests.
5. Customers can vote on feature requests.
6. Customers can receive notifications.
7. Administrators can manage customers.
8. Administrators can manage feedback.
9. Administrators can manage issues.
10. Administrators can manage feature requests.
11. Administrators can update issue and feedback statuses.
12. Administrators can view dashboard statistics.
13. All application data is stored in PostgreSQL.
14. Frontend communicates with backend using real REST APIs.
15. Authentication and authorization are enforced by the backend.

# IMPORTANT DEVELOPMENT RULES

- Inspect the existing repository before implementation.
- Read CFIT_AUDIT_REPORT.md and CFIT_BUILD_PLAN.md.
- Preserve the existing frontend design and branding.
- Do not unnecessarily redesign existing pages.
- Do not delete working functionality.
- Do not create duplicate components.
- Do not create unnecessary files.
- Fix existing issues before adding new features.
- Use reusable components and clean architecture.
- Use TypeScript types instead of any wherever practical.
- Use DTOs instead of exposing JPA entities directly.
- Never hardcode passwords, JWT secrets, or production credentials.
- Never trust frontend role information for authorization.
- Never use mock data in production.
- Never claim tests passed unless they were actually executed.
- Keep existing user changes safe.
- Make changes in small, verifiable stages.
- Maintain a clear implementation progress report.

# PHASE 1 – REPOSITORY REPAIR
Inspect and fix the existing repository.

Tasks:

- Inspect all folders and files.
- Fix missing frontend imports.
- Resolve mockService.ts and seed.ts dependency problems.
- Choose real API integration as the final application mode.
- Fix TypeScript compilation errors.
- Fix Java source syntax and compilation errors.
- Review ContentController.java method structure.
- Check package names and imports.
- Verify Maven dependencies.
- Add Maven Wrapper if appropriate.
- Update .gitignore.
- Protect existing work.
Expected result:
Frontend and backend compile independently.

# PHASE 2 – FRONTEND DEVELOPMENT
Use the existing React + TypeScript application.

Preserve existing design.

Implement and verify:

## Authentication

- Customer registration
- Customer login
- Administrator login
- Logout
- Session handling
- Protected routes
- Role-based navigation
Do not allow users to select administrator privileges during public registration.

## Customer Dashboard

- Welcome section
- Feedback summary
- Open issues summary
- Feature request summary
- Recent activities
- Notifications

## Feedback Management

- Submit feedback
- Feedback category
- Rating
- Description
- Feedback list
- Feedback details
- Feedback status
- Search and filters

## Issue Management

- Report an issue
- Issue category
- Description
- Priority
- Severity
- Issue tracking
- Status tracking
- Issue history

## Feature Management

- Create feature requests
- View feature requests
- Feature details
- Voting
- Voting counts
- Feature status

## Notifications

- Notification list
- Unread count
- Mark as read
- Mark all as read

## Administrator Dashboard

- Total customers
- Total feedback
- Total issues
- Pending issues
- Resolved issues
- Feature request statistics
- Recent activities

## Administrator Management

- Customer management
- Activate/deactivate accounts
- Feedback management
- Issue management
- Feature management
- Status updates
- Search and filtering

## UI Requirements

- Responsive layout
- Desktop support
- Mobile support
- Form validation
- Loading indicators
- Empty states
- Error messages
- Success messages
- Accessible controls
- Consistent design

# PHASE 3 – BACKEND DEVELOPMENT
Implement a complete Spring Boot backend.

Use layered architecture:

Controller
Service
Repository
Entity
DTO
Config
Security
Exception

Implement:

## Authentication APIs
POST /api/auth/register
POST /api/auth/login

Requirements:

- BCrypt password hashing
- JWT authentication
- Token validation
- Active account verification
- Unique email validation
- Safe administrator bootstrap
- Backend role enforcement

## Feedback APIs
GET /api/feedback
GET /api/feedback/{id}
POST /api/feedback
PATCH /api/feedback/{id}
DELETE /api/feedback/{id}

## Issue APIs
GET /api/issues
GET /api/issues/{id}
POST /api/issues
PATCH /api/issues/{id}
DELETE /api/issues/{id}

## Feature APIs
GET /api/features
GET /api/features/{id}
POST /api/features
PATCH /api/features/{id}
POST /api/features/{id}/vote

## Notification APIs
GET /api/notifications
POST /api/notifications/{id}/read
POST /api/notifications/read-all

## User APIs
GET /api/users
GET /api/users/{id}
PATCH /api/users/{id}

Implement proper access control for every endpoint.

Customers must only access their own private records.

Administrators must have authorized management access.

Use server-generated IDs, timestamps, and ownership values.

Add:

- Input validation
- DTO validation
- Global exception handler
- Standard API error responses
- Pagination
- Sorting
- Filtering
- Logging
- OpenAPI documentation
Do not expose sensitive user data.

# PHASE 4 – POSTGRESQL DATABASE
Use PostgreSQL as the main database.

Configure:

- Database connection
- JPA
- Hibernate
- Flyway migrations
Create suitable tables for:

1. users
2. feedback
3. issues
4. features
5. feature_votes
6. notifications
7. audit_logs
Define:

- Primary keys
- Foreign keys
- Unique constraints
- Required fields
- Indexes
- Relationships
- Created timestamps
- Updated timestamps
Ensure that database migrations work on a fresh database.

Do not use Hibernate auto-update as the production schema migration strategy.

Keep database credentials in environment variables.

# PHASE 5 – FRONTEND AND BACKEND CONNECTION
This phase is extremely important.

Connect React frontend to Spring Boot backend.

Configure:

- Axios instance
- API base URL
- Authorization headers
- JWT handling
- Request interceptors
- Response interceptors
- API error handling
- Loading states
- Authentication state
- Session expiry handling
Replace all remaining production mock-service calls.

Connect every customer page to real backend APIs.

Connect every administrator page to real backend APIs.

Verify every API request and response matches the backend DTO contract.

Expected flow:

Customer UI
|
v
React + TypeScript
|
v
Axios API Client
|
v
Spring Boot REST API
|
v
Spring Security + JWT
|
v
Service Layer
|
v
Repository Layer
|
v
PostgreSQL Database

All CRUD operations must work with real database data.

# PHASE 6 – SECURITY
Implement:

- JWT signature verification
- Strong external JWT secret
- BCrypt password encoding
- Customer and administrator role authorization
- Account activation checks
- Customer data ownership validation
- Input validation
- CORS restrictions
- Secure error handling
- Login rate limiting
- Security event logging
- Sensitive information protection
Do not commit real secrets to GitHub.

Do not use default production administrator passwords.

Do not allow public administrator registration.

# PHASE 7 – TESTING
Testing is mandatory.

## Frontend Tests
Test:

- Application startup
- Routing
- Login
- Registration
- Protected pages
- Customer dashboard
- Feedback forms
- Issue forms
- Feature requests
- Voting
- Notifications
- Administrator dashboard
- Status updates
- Loading and error states
Run:
npm.cmd run build
npm.cmd run lint
npm.cmd test

If the test script does not exist, configure an appropriate frontend test framework and add meaningful tests.

## Backend Tests
Use JUnit and Mockito.

Test:

- Authentication
- Registration
- Login
- JWT validation
- Password hashing
- Customer authorization
- Administrator authorization
- Feedback CRUD
- Issue CRUD
- Feature CRUD
- Voting
- Notifications
- User activation
- Database repositories
- Exception handling
Run:
mvn clean test
mvn clean package

If Maven Wrapper is configured, use it consistently.

## API Tests
Use Postman or automated integration tests.

Test:

- Valid requests
- Invalid requests
- Missing fields
- Invalid tokens
- Unauthorized access
- Duplicate email
- Invalid user roles
- Customer cross-user access
- Administrator access
- Database persistence

## END-TO-END TEST
Verify this complete workflow:

1. Customer registers.
2. Customer logs in.
3. Customer submits feedback.
4. Feedback is saved in PostgreSQL.
5. Customer reports an issue.
6. Issue is saved in PostgreSQL.
7. Customer creates a feature request.
8. Customer votes for a feature.
9. Administrator logs in.
10. Administrator views customer feedback.
11. Administrator updates feedback status.
12. Administrator updates issue status.
13. Customer sees updated status.
14. Customer receives notifications.
15. Customer logs out.
Verify all steps using actual application data.

# PHASE 8 – GITHUB AND DEPLOYMENT
Prepare:

- Clean Git repository
- README.md
- Environment variable example file
- Database setup instructions
- Frontend setup instructions
- Backend setup instructions
- API documentation
- Testing documentation
- Deployment instructions
Add CI pipeline for:

- Frontend build
- Frontend lint
- Backend compilation
- Backend tests
Add Docker configuration if appropriate.

Never commit:

- Passwords
- JWT secrets
- .env files
- Database credentials
- Private tokens

# PHASE 9 – FINAL VERIFICATION
Perform a complete final audit.

Verify:

- Frontend builds successfully.
- Backend compiles successfully.
- Backend starts successfully.
- PostgreSQL connects successfully.
- Database migrations run successfully.
- Customer registration works.
- Customer login works.
- Administrator login works.
- All CRUD APIs work.
- All frontend pages use actual backend data.
- Authorization works.
- All important automated tests pass.
- No critical build errors remain.
- Documentation matches the actual application.

# REQUIRED DELIVERABLES
Create or update:

1. CFIT_FINAL_PROJECT_REPORT.md
2. CFIT_API_DOCUMENTATION.md
3. CFIT_DATABASE_DOCUMENTATION.md
4. CFIT_TEST_REPORT.md
5. README.md
6. .env.example
Include the final project structure.

Create a final feature verification table.

For each feature use:

- COMPLETED
- PARTIALLY COMPLETED
- NOT STARTED
- FAILED
- NOT VERIFIED
Calculate completion percentage only from verified acceptance criteria.

# EXECUTION INSTRUCTIONS
Do not attempt to change the entire project blindly in one step.

First inspect the audit report and build plan.

Then:

1. Present the implementation sequence.
2. Identify blockers.
3. Preserve the existing work.
4. Implement Phase 1.
5. Build and test Phase 1.
6. Continue through each dependent phase.
7. Fix errors before proceeding.
8. Update project documentation and progress.
You have permission to implement the full project in the existing repository.

Do not stop after generating example code or a roadmap. Implement the actual files, connect the frontend and backend, run available tests, and report any remaining environment blockers honestly.

FINAL GOAL:

Deliver a working CFIT Customer Feedback & Issue Tracking System using React, TypeScript, Java Spring Boot, Spring Security, JWT, PostgreSQL, and REST APIs.

The final result must be a tested full-stack application, not just a frontend prototype.