# API Conventions (M0)

- **Base path & versioning:** URI-versioned `/api/v1`.
- **OpenAPI / Swagger:** Available at `/api/docs` when `SWAGGER_ENABLED=true` (development default).
- **Implemented endpoint (M0):**
  - `GET /api/v1/health` → `200 OK` `{ "status": "ok" }`
- **Standard error envelope:**
  ```json
  {
    "error": {
      "code": "ERROR_CODE",
      "message": "Human-readable message",
      "requestId": "uuid",
      "timestamp": "ISO-8601"
    }
  }
  ```
- **No domain/business routes** are implemented in M0.
