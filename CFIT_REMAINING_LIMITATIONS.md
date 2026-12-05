# CFIT Remaining Limitations

1. Screenshot and attachment fields are present in the UI but do not upload file content to backend storage.
2. Feedback/issue comments and notifications are stored in the JSON-backed content model; there are no separate relational comment entities.
3. Email delivery is not implemented.
4. The local SQLite/browser test environment is not a PostgreSQL integration test environment.
5. Secrets and administrator credentials must be supplied externally; no development credentials are embedded in the application.
