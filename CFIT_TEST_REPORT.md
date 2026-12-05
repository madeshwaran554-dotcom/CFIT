# CFIT Test Report

**Report date:** 2026-12-05

## Executed and Passed

| Check | Evidence |
|---|---|
| Frontend npm install | 187 packages, 0 vulnerabilities |
| `npm.cmd run lint` | PASS with one React Hook Form compatibility warning and one profile effect warning |
| `npm.cmd run build` | PASS |
| `npm.cmd test` | PASS, 2 files / 6 tests |
| Backend `mvnw.cmd clean test` | PASS, 5 tests |
| Backend `mvnw.cmd clean package` | PASS |
| Docker Compose configuration/build | PASS |
| PostgreSQL 16 container and health | PASS |
| Flyway startup validation/migration | PASS: schema version 1, migration already current |
| Backend container health | PASS: `/api/health` returned UP |
| Frontend container health | PASS: HTTP 200 at port 5173 |
| Live customer registration/login | PASS |
| Live customer feedback creation | PASS |
| Live customer issue creation | PASS |
| Live customer feature creation | PASS |
| Live profile read | PASS |
| Live administrator bootstrap/login | PASS |
| Live customer/admin role separation | PASS: customer access to `/api/users` returned HTTP 403 |

## Docker Verification

The complete Compose stack started with PostgreSQL, backend, and frontend containers. Container health states reached healthy. The existing named PostgreSQL volume was preserved and its existing password was used.

## Remaining Test Gaps

- Browser automation is not included; HTTP and build/runtime checks were executed.
- CI workflow was not executed in GitHub Actions.
- Automated backend integration test suite for every REST endpoint is not yet present.
