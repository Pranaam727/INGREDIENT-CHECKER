# PROJECT_MEMORY.md — Ingredient Checker 2.0

## Status Legend
- **Verified fact:** Confirmed directly from local Git, files, commands, or test execution.
- **Previously reported:** Reported in prior project handoff context but independently re-verified where possible.
- **Approved decision:** Explicit approved architecture or scope.
- **Assumption:** Plausible but not independently proven.
- **Unresolved:** Requires further work or expert review.

## 1. Product Vision and Target Users
- **Verified fact:** Ingredient Checker 2.0 is intended to move beyond the legacy Indian-snack prototype toward a reviewed, architecture-governed application.
- **Approved decision:** Product assessment, personal tracking, and production scientific data are deferred by milestone; M0 is an engineering foundation shell.
- Target users include consumers checking packaged food ingredients, with later personal tracking and reporting capabilities. Production safety language requires scientific and regulatory review.

## 2. Existing Application Background
- **Verified fact:** The tracked repository contains the legacy static application in `index.html`, `README.md`, and `files/`.
- **Previously reported:** The legacy app is v1.1.0, uses a vanilla JS/HTML/CSS stack, Tesseract.js OCR, local JSON data, and browser local storage.
- **Verified fact:** A byte-for-byte copy of `files/ingredient-checker/ingredient-checker/` exists under `legacy/v1/`; SHA-256 hashes for all 13 copied files match the originals.
- **Unresolved:** Legacy claims, ingredient classifications, and source fields require scientific expert review before promotion.

## 3. Task 01 Audit Findings
- **Previously reported and present in docs:** Allergen omissions include peanuts, tree nuts, wheat starch, barley flour, sulphites, lactose, and `rai`.
- **Previously reported and present in docs:** Legacy data has a false-positive cocoa-butter dairy tag, duplicate/conflicting INS aliases, and generic source fields.
- These findings do not verify scientific conclusions and must be treated as migration-risk findings, not authoritative results.

## 4. Task 02 Architectural Decisions
- **Approved decision:** pnpm monorepo; Next.js/React/TypeScript frontend; NestJS/TypeScript REST/OpenAPI backend; PostgreSQL/Prisma; Supabase Auth; modular monolith; pure TypeScript domain package; strict module boundaries.
- **Approved decision:** Docker Compose for local PostgreSQL and GitHub Actions for CI.
- **Approved decision:** Jest and Supertest for API/unit tests; Playwright for browser E2E.

## 5. Task 03 Final Architecture Decisions
- **Approved decision:** URI API versioning at `/api/v1`; strict validation; centralized error envelopes; Helmet; CORS allowlisting; structured request logging.
- **Approved decision:** M0 defers Supabase Auth, HttpOnly session handling, Prisma schema, database RLS, scientific engine, OCR/barcode production workflows, and personal health features.
- **Unresolved expert-review:** FSSAI category-scoped authorizations, sulphite wording, INS 322 source dependence, free-from substantiation, ODbL/ICMR-NIN licensing, clinical emergency triggers, and DPDP Act review.

## 6. Task 04 M0 Implementation Report
- **Verified fact:** M0 implementation exists entirely as untracked local files while HEAD remains the legacy baseline.
- M0 includes a Next.js shell, NestJS API shell, shared domain/contracts packages, shared TypeScript config, Docker Compose, API health endpoint, Swagger, Jest/Supertest, Playwright configuration, CI workflow, documentation, and legacy copy.
- **Previously reported achievement:** API health and Swagger were implemented in M0.
- **Verified result:** Live local health and Swagger checks returned successfully.

## 7. Actual Local Git and HEAD
- **Verified fact:** Actual root: `C:\Projects\Ingredient-Checker`.
- **Verified fact:** Branch: `feature/m0-foundation`.
- **Verified fact:** HEAD: `4cb930f0b864c7a4f5948ab5f543e96e8edc6f34`.
- **Verified fact:** Remote: `origin https://github.com/Pranaam727/INGREDIENT-CHECKER.git`.
- **Verified fact:** `git status --short --branch` is clean with respect to tracked files and shows M0 files as untracked.
- No tracked modifications or staged changes were present during takeover.
- No changes made after the historical baseline are identified beyond the untracked M0 implementation itself.

## 8. Complete Project Structure
- Top-level legacy: `README.md`, `Jenkinsfile`, `index.html`, `files/`, archives.
- M0: `apps/web`, `apps/api`, `packages/domain`, `packages/contracts`, `packages/config`, `docs/architecture`, `docs/security`, `docs/data-governance`, `docs/api`, `legacy/v1`, `.github/workflows`, Docker Compose, pnpm workspace and lockfile.
- M0 build outputs and test caches are currently present locally where ignored or untracked, including API/dist, package/dist, Next `.next`, tsbuildinfo, and test-results.
- `.agents/` exists locally and must not be overwritten or published; it is untracked.

## 9. Technology Stack and Pinned Versions
- Node: 24.19.0 verified locally. Package `package.json` requires Node >=22 and pnpm >=10.
- pnpm: packageManager `pnpm@12.30.1`; Corepack reports 12.30.1 and dependencies installed successfully through direct Corepack invocation.
- Git: 2.53.0.windows.2 verified.
- Next.js 16.5.3, React 19.3.1, TypeScript 5.9.3.
- NestJS 11.2.14, Swagger 11.4.8, Helmet 9.0.0, Zod 4.6.7.
- PostgreSQL Docker image: `postgres:16-alpine` configured.
- Jest 30.5.2, Supertest 7.3.2, Playwright 1.66.1, ESLint 9.39.5, Prettier 3.10.3.
- Docker CLI/Desktop and psql were unavailable in Windows PATH during takeover.

## 10. Existing Changes and Untracked Files
- **Verified fact:** All M0 source/configuration directories and files are untracked.
- Existing untracked top-level items include `.agents/`, `.github/`, `apps/`, `docs/`, `legacy/`, `packages/`, configuration, package manifests, lockfile, and `.env.example`.
- No `AGENTS.md` or `PROJECT_MEMORY.md` existed before takeover; these files are now newly created.
- No tracked modifications or staged changes existed before takeover.

## 11. Legacy Application Preservation
- **Verified fact:** Legacy files under `legacy/v1/` match original files under `files/ingredient-checker/ingredient-checker/` by SHA-256.
- Legacy JSON datasets are quarantined and are not approved production data.
- Original tracked repository files remain unchanged.

## 12. Security Requirements
- Public health endpoint must expose only liveness status.
- Helmet, strict CORS, strict validation, centralized errors, and request IDs are M0 requirements.
- Personal data later requires Supabase/JWT verification, Next.js HttpOnly session handling, PostgreSQL FORCE RLS, cross-user isolation tests, authorization tests, and rate/CSRF controls.
- `.env` is ignored. `.env.example` contains placeholders only.
- Public memory must never contain credentials or private user data.

## 13. Scientific and Regulatory Requirements
- Scientific engine and production data require source evidence, provenance, normalization, validation, review, approval, and production stages.
- Never present a disputed or insufficient-evidence ingredient as guaranteed safe or harmful.
- Later science and emergency logic require independent expert review; software tests do not establish scientific correctness.
- Legacy data is not authoritative production evidence.

## 14. Database Architecture
- **Approved decision:** PostgreSQL 16; Prisma ORM; Docker local development; local-only binding to `127.0.0.1`; later FORCE RLS with a non-bypass role and transaction-local session claims.
- **Not implemented:** Prisma schema, migrations, database models, RLS policies, and auth database integration.

## 15. API Architecture
- NestJS modular REST API; base `/api`; URI versioning `/api/v1`.
- M0 route: `GET /api/v1/health`.
- Swagger at `/api/docs` when enabled.
- Standardized error envelope and strict request validation.
- M1 onward requires authenticated domain routes and authorization boundaries.

## 16. Outstanding Expert-Review Requirements
- FSSAI category-scoped ingredient authorizations.
- Sulphite labeling and threshold wording.
- Source-dependent lecithin (INS 322) evidence.
- Verified-free-from substantiation.
- Open Food Facts ODbL and ICMR-NIN attribution/licensing.
- Clinical emergency trigger review.
- Indian DPDP Act legal/data-governance review.

## 17. Environment and Tooling Problems
- **Verified fact:** Windows PATH lacked `pnpm`, `docker`, and `psql` commands.
- Corepack direct invocation worked, while `corepack enable` was blocked from creating a shim in `C:\Program Files\nodejs`.
- Recursive package scripts that invoke bare `pnpm` could not run in the local Windows shell because the pnpm shim is not globally available.
- Equivalent package tasks were executed successfully through `corepack pnpm --filter ...`.
- Docker/Desktop could not be queried because Docker CLI was unavailable.
- WSL Ubuntu 2 was stopped; WSL shell reported no Node executable. No global configuration or cross-platform executable mixing was performed.
- Docker/PostgreSQL and Playwright browser E2E remain unexecuted pending usable tooling.

## 18. Tests Completed, Failed and Pending
- **Passed:** ESLint across workspace.
- **Passed:** Strict typecheck for domain, contracts, API, and web packages.
- **Passed:** API Jest/Supertest suite: 1 suite, 2 tests.
- **Passed:** Prettier format check.
- **Passed:** Package builds for domain, contracts, API, and Next.js web.
- **Passed:** Live API health endpoint HTTP 200 and Swagger HTTP 200.
- **Passed:** Legacy 13-file SHA-256 preservation comparison.
- **Not passed/failed:** Bare recursive `pnpm typecheck`, `pnpm test`, and `pnpm build` wrappers failed in this shell because `pnpm` was not globally resolved, not due to source/test failures.
- **Verified PASS:** Playwright Chromium installation and browser E2E.
- **Verified NOT EXECUTED:** Docker/PostgreSQL startup, Compose validation, container health, and database connectivity because Docker Desktop/CLI is unavailable.
- **Verified PASS:** Live Nest startup produced no middleware wildcard deprecation warning.

## 19. Completed Milestones
- M0 workspace implementation was previously produced and is present locally.
- M0 reconciliation package checks and live API smoke checks are partially complete.

## 20. Current Development Milestone
- **M0 reconciliation only.** M1 has not started.

## 21. Next Authorized Tasks
- Complete M0 reconciliation without beginning M1.
- Decide whether to fix the Nest middleware wildcard pattern only if a verified non-breaking warning or runtime issue exists.
- Repair local pnpm invocation/documentation if the user chooses to authorize global Corepack setup or an alternative environment.
- Run Docker/PostgreSQL and Playwright only if Docker Desktop and browser tooling become usable.
- Create the user-authorized publication commit only for `AGENTS.md` and `PROJECT_MEMORY.md`, after exact diff and secret review.

## 22. Chronological Progress Changelog
- 2026-12-23: Verified actual repository root and remote; actual branch `feature/m0-foundation`; HEAD `4cb930f`.
- 2026-12-23: Verified M0 implementation existed only as untracked files and preserved it without deletion or reset.
- 2026-12-23: Verified all 13 legacy preservation copies match originals by SHA-256.
- 2026-12-23: Verified Node, Git, pnpm package metadata, WSL/Docker/psql availability, and public docs.
- 2026-12-23: Installed/frozen dependencies via direct Corepack pnpm; corepack lockfile supply-chain check passed.
- 2026-12-23: ESLint passed; package typechecks passed; 2 API tests passed; format check passed; all M0 builds passed.
- 2026-12-23: Live API health endpoint and Swagger route returned HTTP 200.
- 2026-12-23: Docker CLI/Desktop and browser E2E remained unavailable; WSL lacked a Node executable.
- 2026-12-23: Created `AGENTS.md` and `PROJECT_MEMORY.md` with public-safe content only.
- 2026-12-23: Reviewed and secret-scanned both files; staged exactly `AGENTS.md` and `PROJECT_MEMORY.md` only.
- 2026-12-23: Created documentation-only commit `f28bec6` (`docs: add project memory and agent instructions`).
- 2026-12-23: Pushed `feature/m0-foundation` to `origin/feature/m0-foundation` and set it as the tracking branch.
- 2026-12-23 M0 final verification: Native Windows environment is Node v24.19.0, win32, Corepack 0.35.0, pnpm 12.30.1, Git 2.53.0.windows.2.
- 2026-12-23 M0 final verification: Docker CLI/Desktop and psql are not available in Windows PATH or as running processes; Docker/PostgreSQL validation, startup, health, and connectivity are NOT EXECUTED. Manual Docker Desktop installation is required; no Docker/WSL workaround was attempted.
- 2026-12-23 M0 final verification: Playwright Chromium was installed from existing workspace dependencies. Actual Chromium E2E passed 1/1 test.
- 2026-12-23 M0 final verification: Package-level strict typechecks passed for domain, contracts, API, and web; package-level builds passed for domain, contracts, API, and Next.js web.
- 2026-12-23 M0 final verification: ESLint passed, Prettier format check passed, Jest/Supertest passed 1 suite and 2 tests.
- 2026-12-23 M0 final verification: Live Next.js web shell returned HTTP 200; live API health returned 200 `{ "status": "ok" }`; Swagger route returned HTTP 200.
- 2026-12-23 M0 final verification: All 13 legacy-versus-original SHA-256 file comparisons matched exactly.
- 2026-12-23 M0 final verification: Bare `pnpm typecheck` and bare `pnpm build` wrappers failed only because pnpm is not exposed as a native Windows command; equivalent package-level Corepack invocations passed. `pnpm lint`, format check, and API test wrappers passed or were invoked successfully.
- 2026-12-23 M0 final verification: Nest live startup and route resolution showed no middleware wildcard deprecation warning. The wildcard line remains in source as an observed non-failing implementation detail.
- 2026-12-23 M0 PostgreSQL verification: Docker Desktop 29.10.2 and Docker Compose v5.8.1 were available through `C:\Users\Admin\AppData\Local\Programs\DockerDesktop\resources\bin\docker.exe`.
- 2026-12-23 M0 PostgreSQL verification: `docker compose --env-file .env.example config --quiet` passed. Container `ingredient-checker-postgres` was running PostgreSQL 16 Alpine and was reported `healthy` by Docker health state.
- 2026-12-23 M0 PostgreSQL verification: Named volume `ingredient_checker_pgdata` is mounted read/write at `/var/lib/postgresql/data`; Docker reported source `/var/lib/docker/volumes/ingredient_checker_pgdata/_data`, destination `/var/lib/postgresql/data`, driver `local`.
- 2026-12-23 M0 PostgreSQL verification: `pg_isready -h 127.0.0.1 -p 5432 -U ic_dev_user -d ingredient_checker_dev` returned `127.0.0.1:5432 - accepting connections`.
- 2026-12-23 M0 PostgreSQL verification: SQL connection returned database `ingredient_checker_dev`, user `ic_dev_user`, and `PostgreSQL 16.16 on x86_64-pc-linux-musl, compiled by gcc (Alpine 15.2.0) 15.2.0, 64-bit`.
- 2026-12-23 M0 PostgreSQL verification: Before the probe, schema `m0_verification` count was 0. A committed probe created only that schema, table `m0_verification.persistence_probe`, and record `m0-persistence-2026-12-23-a1239e2`.
- 2026-12-23 M0 PostgreSQL verification: Restarting only `ingredient-checker-postgres` left the container at `Up ... (healthy)`, and the unique record was returned after restart with created timestamp `2026-12-23 18:03:38.556048+00`, confirming named-volume persistence.
- 2026-12-23 M0 PostgreSQL verification: `DROP SCHEMA m0_verification CASCADE` removed only the test schema and table. A final query returned schema count 0. No application schema or table was modified or deleted.
- 2026-12-23 M0 infrastructure rerun: Docker Compose validation, lint, all package typechecks, Jest/Supertest, and format check passed.
- 2026-12-23 M0 source-baseline review: HEAD and origin/feature/m0-foundation both remain 5415a6c; branch is synchronized and no staged files exist.
- 2026-12-23 M0 source-baseline review: M0 implementation remains untracked and must not be published without explicit authorization. No files were staged, committed, reset, cleaned, or deleted.
- 2026-12-23 M0 source-baseline review: `node_modules`, `.next`, `dist`, `tsconfig.tsbuildinfo`, `test-results`, `.env`, and `.agents/` are local-only and excluded or local-sensitive. `.env.example` is the only environment template intended for version control.
- 2026-12-23 M0 source-baseline review: Frozen offline pnpm install, lint, strict package typechecks, builds, Jest/Supertest, and format check passed. Playwright browser E2E passed earlier and is included in M0 completion evidence.
- 2026-12-23 M0 source-baseline review: All 13 legacy `v1` files match original repository copies by SHA-256. Legacy datasets remain quarantined and are not approved scientific production data.
- 2026-12-23 M0 source-baseline review: Secret-pattern scan found only placeholder password text and public localhost/remote URLs; no real API key, bearer token, private key, credential URI, or secret value was identified.
- 2026-12-23 M0 publication: Commit `91f6462` (`chore: publish verified M0 monorepo foundation`) published 62 approved files to `feature/m0-foundation` after passing frozen install, lint, typecheck, tests, format, builds, Playwright, Compose, Docker health, PostgreSQL, and secret checks.
