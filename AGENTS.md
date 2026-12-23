# AGENTS.md — Ingredient Checker 2.0

## Session Start
- Read `PROJECT_MEMORY.md` at the beginning of every new project session.
- Inspect Git status and current branch/HEAD before implementation.
- Identify existing local modifications and preserve them. Never reset, clean, overwrite, or discard user work.
- Never delete untracked files and never use `git add .` or `git add -A` for publication.

## Architecture and Changes
- Follow the approved pnpm monorepo architecture and technology stack: Next.js, React, TypeScript, NestJS, REST/OpenAPI, PostgreSQL, Prisma, Supabase Auth, Docker, Docker Compose, GitHub Actions, Jest, Supertest, and Playwright.
- Preserve modular-monolith boundaries and the pure TypeScript domain package.
- Do not silently change architecture. Significant deviations require documented approval.
- Do not publish application code without explicit approval.

## Scientific and Safety Rules
- Never fabricate food products, ingredient records, scientific references, or evidence.
- Never make unsupported health or safety claims and never diagnose users through symptoms.
- Never declare any food guaranteed safe.
- Never use an LLM as the authoritative food-assessment engine.
- Maintain evidence provenance for ingredient and scientific data.
- Legacy ingredient datasets are quarantined until independently reviewed and promoted through an approved evidence pipeline.

## Quality and Security
- Require automated tests for critical food-safety rules.
- Require authorization and cross-user isolation testing for personal data.
- Never expose API keys, tokens, passwords, private keys, OAuth secrets, personal health records, `.env` contents, MCP credentials, or sensitive logs in project memory or public documentation.
- Keep `.env` ignored and use only placeholders in `.env.example`.
- Do not include `.agents/mcp_config.json` or private configuration in project publication.
- Preserve `.agents/mcp_config.json` if present and never overwrite it.

## Milestone Control
- For every implementation milestone, inspect the specification and existing code, plan, implement only authorized scope, run unit/integration tests, typecheck, lint, inspect the complete diff, and perform a separate read-only code review.
- Fix identified defects and rerun affected tests.
- Update `PROJECT_MEMORY.md` after every milestone.
- Never claim tests passed unless they were executed and reported accurately.
- M1 is not authorized until M0 reconciliation is complete and separately approved.
