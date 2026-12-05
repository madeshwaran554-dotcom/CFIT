# CFIT API Documentation

Base URL: `http://localhost:8080/api`

## Authentication

All endpoints except `/auth/**`, OpenAPI, and Swagger require `Authorization: Bearer <jwt>`.

### Register

`POST /auth/register`

```json
{"name":"Customer Name","email":"customer@example.com","password":"secure-password"}
```

Always creates an active customer account. Administrator registration is rejected/not accepted.

### Login

`POST /auth/login`

```json
{"email":"customer@example.com","password":"secure-password"}
```

Response:

```json
{"token":"<jwt>","user":{}}
```

## Feedback

- `GET /feedback`
- `GET /feedback/{id}`
- `POST /feedback`
- `PATCH /feedback/{id}` - administrator
- `DELETE /feedback/{id}` - administrator

Create fields:

```json
{"title":"Dashboard issue","category":"User Experience","description":"Detailed feedback text","rating":5}
```

## Issues

- `GET /issues`
- `GET /issues/{id}`
- `POST /issues`
- `PATCH /issues/{id}` - administrator
- `DELETE /issues/{id}` - administrator

Create fields include title, type, description, priority, severity, steps, expected, actual, browser, and OS.

## Features

- `GET /features`
- `GET /features/{id}`
- `POST /features`
- `PATCH /features/{id}` - administrator
- `DELETE /features/{id}` - administrator
- `POST /features/{id}/vote` - customer

Create fields:

```json
{"title":"Export reports","description":"Detailed feature description","category":"Reporting"}
```

## Notifications

- `GET /notifications`
- `POST /notifications/{id}/read`
- `POST /notifications/read-all`

Notifications are owner-scoped and cannot be created directly through the public API.

## Users

- `GET /users` - administrator
- `GET /users/{id}` - administrator
- `PATCH /users/{id}` - administrator
- `DELETE /users/{id}` - administrator
- `GET /users/me` - authenticated
- `PATCH /users/me` - authenticated; accepts `{ "name": "New Name" }`

## Health

- `GET /api/health` - public health status

## Collection Listing

Optional query parameters:

- `page`: zero-based page number
- `size`: 1 to 100
- `sort`
- `direction`: `asc` or `desc`
- `status`
- `category`
- `priority`
- `severity`
- `search`

Without `page` or `size`, collection endpoints return arrays for frontend compatibility. With either parameter, collection endpoints return:

```json
{"content":[],"page":0,"size":100,"totalElements":0,"totalPages":0,"sort":"createdAt,desc"}
```

## Error Response

```json
{
  "timestamp":"...",
  "status":400,
  "error":"Bad Request",
  "message":"Request validation failed",
  "path":"/api/feedback",
  "errors":{"title":"must not be blank"}
}
```
