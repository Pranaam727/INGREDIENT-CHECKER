# Security Principles (M0 Baseline)

1. **Public Health Endpoint Hygiene:** `GET /api/v1/health` returns strictly `{ "status": "ok" }` with no database status, version numbers, config, or secrets.
2. **Security Headers & CORS:** Helmet enabled by default in `apps/api`; CORS strictly driven by `CORS_ALLOWED_ORIGINS` allowlist.
3. **Validation & Error Handling:** Global strict `ValidationPipe` (`whitelist: true`, `forbidNonWhitelisted: true`, `transform: true`) and centralized exception filter returning standardized error envelopes without stack traces in production.
4. **Structured Logging:** Requests logged as JSON with `requestId`, `method`, `path`, `statusCode`, and `durationMs` — never auth headers, cookies, tokens, bodies, or PII.
5. **Local-Only Database Binding:** PostgreSQL in `docker-compose.yml` binds strictly to `127.0.0.1:${POSTGRES_PORT}`.
6. **Secrets Policy:** `.env` files are git-ignored. Only `.env.example` with placeholder values is committed.
7. **Deferred Security Controls:** Supabase Auth JWT/JWKS verification (`RS256`/`ES256`), Next.js HttpOnly BFF session cookies, PostgreSQL `FORCE ROW LEVEL SECURITY` (`SET LOCAL` inside Prisma transactions with `NOBYPASSRLS` role), rate limiting, and CSRF controls will be implemented in Milestone M1.
