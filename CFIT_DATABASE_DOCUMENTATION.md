# CFIT Database Documentation

## Target Database

PostgreSQL 16 is the production target. Flyway owns schema changes.

## Configuration

Required environment variables:

- `DATABASE_URL`
- `DATABASE_USERNAME`
- `DATABASE_PASSWORD`
- `JWT_SECRET`
- optional `ADMIN_EMAIL`
- optional `ADMIN_PASSWORD`

The application validates the Hibernate schema and does not use `ddl-auto=update`.

## Migration

Migration: `backend/src/main/resources/db/migration/V1__initial_schema.sql`

It creates:

- `user_accounts`
- `feedback`
- `issues`
- `features`
- `notifications`
- `feature_votes`
- `audit_logs`
- `content_records`

The migration defines primary keys, foreign keys, unique constraints, status/role checks, and indexes for owner, status, category, priority, notification, and audit-log access.

## Relationships

- User to feedback/issues/features/notifications: one-to-many
- Feature to feature_votes: one-to-many
- User to feature_votes: one-to-many
- Administrator actor to audit_logs: optional many-to-one
- Deleting a user cascades owned records and feature votes
- Deleting a feature cascades feature votes

## Fresh Database Procedure

```powershell
docker compose up -d postgres
Set-Location backend
.\mvnw.cmd spring-boot:run
```

On startup, Flyway applies `V1__initial_schema.sql`, Hibernate validates the entities, and the configured administrator bootstrap may create the administrator.

## Executed PostgreSQL Verification

The PostgreSQL 16 and backend containers started successfully. Flyway validated and reported migration version 1 as current. Hibernate schema validation passed, backend health returned UP, and live customer data was persisted through register and create operations.
