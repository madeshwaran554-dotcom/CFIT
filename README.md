# Customer Feedback & Issue Tracking System

A complete frontend-only React application for customers and administrators to submit feedback, report bugs, track issues, vote on feature requests, and manage support activity.

## Features

- Mock customer and administrator authentication
- Protected role-based routes
- Feedback submission and management
- Bug reporting and issue timelines
- Feature requests and voting
- Notification center
- Administrator dashboard and Kanban board
- Responsive Tailwind CSS interface
- LocalStorage persistence for frontend testing

## Run locally

```bash
npm install
npm run dev
```

Open the address shown by Vite, usually `http://localhost:5173`.

## Demo accounts

Use any valid password with at least six characters:

- Customer: `customer@cfit.com`
- Administrator: `admin@cfit.com`

## Environment

Copy `.env.example` to `.env`:

```bash
VITE_API_BASE_URL=http://localhost:8080/api
```

The current frontend does not call the real API. It uses `src/services/mockService.ts` and browser LocalStorage.

## Java Spring Boot integration

Later, replace mock service implementations with calls from `src/api/*.ts` and `src/services/*.ts`. Keep React components unchanged by preserving the existing service interfaces.

The Axios instance is in `src/api/axiosInstance.ts`. It reads the API URL from `VITE_API_BASE_URL` and attaches a future JWT bearer token from LocalStorage.

## Build

```bash
npm run build
npm run preview
```
