# Ingredient Checker 2.0 — Architecture Baseline (M0)

## Approved Baseline
This workspace implements **Milestone M0** of **Task 03 — Architecture Refinement, Scientific Corrections and Final Engineering Baseline**.

## Monorepo Structure
```text
apps/
  web/         # Next.js App Router + React + TypeScript shell (no 3D, no domain UI yet)
  api/         # NestJS REST API shell (/api/v1/health only)
packages/
  domain/      # Pure TypeScript domain foundation (zero NestJS/Prisma/DOM deps)
  contracts/   # Shared Zod validation schemas & error definitions
  config/      # Shared TypeScript, ESLint, Prettier & Jest configuration presets
docs/
  architecture/
  security/
  data-governance/
  api/
legacy/
  v1/          # Byte-for-byte preserved v1.1.0 vanilla JS application (read-only fallback)
```

## Module & Package Boundaries
- `packages/domain` MUST remain pure TypeScript with zero imports from NestJS, Prisma, React, Next.js, or browser DOM APIs.
- `packages/contracts` defines runtime-validated API schemas and standard error envelopes shared by `apps/web` and `apps/api`.
- `apps/api` follows a modular NestJS architecture with URI versioning (`/api/v1`), global DTO validation, centralized exception handling, structured request logging, Helmet security headers, and strict CORS allowlisting.
- `apps/web` is an accessible engineering shell only. All product workflows are deferred to subsequent milestones.

## Local Development Setup
```powershell
corepack enable
pnpm install
Copy-Item .env.example .env
# Edit .env with local development credentials
docker compose up -d postgres
pnpm dev
```

## Commands
| Command | Description |
|---|---|
| `pnpm dev` | Run `apps/api` and `apps/web` dev servers in parallel |
| `pnpm build` | Build all packages and apps |
| `pnpm lint` | Run ESLint across workspace |
| `pnpm typecheck` | Run strict TypeScript typechecking (`tsc --noEmit`) |
| `pnpm test` | Run Jest unit/integration tests |
| `pnpm format` | Format files with Prettier |
| `pnpm format:check` | Check Prettier formatting |

## Legacy Preservation Policy
The runnable `v1.1.0` prototype at `files/ingredient-checker/ingredient-checker/` has been copied byte-for-byte into `legacy/v1/` and verified by SHA-256. Original repository files (`README.md`, `Jenkinsfile`, duplicate archives, and `files/`) remain untouched. Legacy JSON datasets are **quarantined** and must NOT be promoted directly to production.

## Deferred Work (Out of Scope for M0)
- Supabase Auth & Next.js HttpOnly BFF session layer
- Prisma ORM schema, migrations, Postgres `FORCE ROW LEVEL SECURITY` (`SET LOCAL` + `NOBYPASSRLS`)
- Ingredient/product ingestion & FSSAI regulatory authorization data
- Scientific assessment engine, allergen/intolerance/sensitivity models
- OCR & barcode scanning
- Personal health profiles, food/symptom diaries, emergency routing, reports
- Unresolved Task 03 expert-review items (FSSAI regulatory citations, clinical emergency triggers, DPDP Act legal review, ODbL/ICMR-NIN licensing)
