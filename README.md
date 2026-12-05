# Customer Feedback & Issue Tracking System

CFIT is a React and TypeScript frontend for customers and administrators to submit feedback, report bugs, track issues, vote on feature requests, and manage support activity. The frontend connects to the Spring Boot REST API using Axios and JWT bearer authentication.

## Features

- Customer registration and customer/administrator login through the backend
- Protected role-based routes
- Feedback submission and management
- Bug reporting and issue timelines
- Feature requests and voting
- Notification center
- Administrator dashboard and Kanban board
- Responsive Tailwind CSS interface
- JWT-backed session persistence and expiry handling
- API loading, empty, and error states

## Run locally

```bash
npm install
npm run dev
```

Open the address shown by Vite, usually `http://localhost:5173`.

## Environment

Copy `.env.example` to `.env`:

```bash
VITE_API_BASE_URL=http://localhost:8080/api
```

The Axios client in `src/api/axiosInstance.ts` reads this URL, attaches the stored bearer token, and clears the local session after an unauthorized response. Public registration always submits a customer account; administrator accounts must be provisioned by the backend.

## Build

```bash
npm run build
npm run lint
npm test
npm run preview
```

The backend must be running and configured before login, registration, and data management can be used. The default development API URL is `http://localhost:8080/api`.

## Docker Compose

```bash
copy .env.example .env
# Set unique DATABASE_PASSWORD and JWT_SECRET values in .env
docker compose up --build -d
```

Open the frontend at `http://localhost:5173`. The API is available at `http://localhost:8080/api`, and Swagger UI is at `http://localhost:8080/swagger-ui.html`.

Use PostgreSQL 16 data through the `cfit-postgres` named volume. `docker compose down` stops containers without deleting the volume. Do not use destructive volume commands for normal updates.

## Documentation

- [API documentation](CFIT_API_DOCUMENTATION.md)
- [Database documentation](CFIT_DATABASE_DOCUMENTATION.md)
- [Testing report](CFIT_TEST_REPORT.md)
- [Implementation report](CFIT_FINAL_PROJECT_REPORT.md)
- [Remaining limitations](CFIT_REMAINING_LIMITATIONS.md)
