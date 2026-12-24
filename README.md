# Mini Morning Brief

A full-stack, fact-only morning brief app. Add stocks to a watchlist and turn end-of-day price data into concise, rule-based facts and flags — with zero recommendations or AI-generated text.

## Tech Stack

- **Data importer:** Python 3 (`psycopg`, `python-dotenv`)
- **Database:** PostgreSQL 16 (schema managed via Prisma migrations)
- **Backend API + Brief engine:** Node.js + TypeScript + NestJS
- **Unit tests:** Jest
- **Web app:** Next.js (App Router) + TypeScript + Tailwind CSS
- **Local orchestration:** Docker Compose

## Project Structure

```text
├── docker-compose.yml          # Starts db + api + web (and optional importer profile)
├── .env.example                # Environment variable template (no secrets)
├── Data/
│   └── mini_morning_brief_sample_data.csv
├── Importer/                   # Part 1: Python CSV import job
│   ├── validator.py            # Pure row validation rules
│   ├── db.py                   # Idempotent PostgreSQL upserts
│   └── import_data.py          # CLI entry point (--csv, --dry-run)
├── Backend/                    # Parts 2 & 3: NestJS API + pure Brief engine
│   ├── prisma/
│   │   ├── schema.prisma       # instruments, daily_prices, watchlist
│   │   └── migrations/         # Reproducible SQL migrations
│   └── src/
│       ├── brief-engine/       # Pure calculations, flags, sentence template, sorting + Jest tests
│       ├── instruments/        # GET /instruments
│       ├── watchlist/          # GET/POST/DELETE /watchlist
│       └── brief/              # GET /brief?date=YYYY-MM-DD
└── Frontend/                   # Part 4: Next.js + Tailwind CSS (mobile-friendly)
    └── src/
        ├── app/                # / (Brief) and /watchlist
        ├── components/         # BriefCard, FlagBadge
        └── lib/                # Typed API client and INR/date formatters
```

## Quick Start (Docker Compose)

1. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```
2. Start PostgreSQL, run migrations, and launch the API + web app:
   ```bash
   docker compose up --build
   ```
   - Web app: `http://localhost:3000`
   - API: `http://localhost:3001`
3. Load the sample CSV into PostgreSQL (safe to run multiple times — no duplicates):
   ```bash
   docker compose --profile tools run --rm importer
   ```

## Local Dev Without Docker (Optional)

- **Importer dry-run (no DB required):**
  ```bash
  python Importer/import_data.py --dry-run
  ```
- **API tests (Brief engine):**
  ```bash
  cd Backend
  npm install
  npm test
  ```

## How Bad & Duplicate Rows Are Handled

Every row is validated before insertion in `importer/validator.py`. Invalid rows are **skipped and logged with their line number and reason** rather than aborting the whole import:

| Row | Issue | Action |
| --- | --- | --- |
| 145 (`2026-12-11 BHARATCHEM`) | Missing `volume` | Skipped & logged (valid row 176 exists for that day) |
| 322 (`2026-13-01 CORALBANK`) | Invalid calendar date (month 13) | Skipped & logged |
| 395 (`2026-12-04 EVERGREENFMCG`) | Negative `close=-5.00` and `high < low` | Skipped & logged (valid row 177 exists for that day) |
| 153 (`2026-11-04 ALPHAENG`) | Duplicate of row 7 | Skipped via `ON CONFLICT (symbol, date) DO NOTHING` |

Out of **445** data rows, **441** unique valid rows are stored across 8 stocks (`HORIZONAUTO` has only 15 trading days, so it exercises the `"Not enough history"` rule).

## Key Design Decisions

- **Pure Brief Engine:** All math, flag rules, sorting, and template sentences live in `Backend/src/brief-engine/` with zero database or HTTP imports, making them trivial to unit-test and reason about.
- **Exact decimal storage:** Prices use PostgreSQL `DECIMAL(12,2)` (never float) and volumes use `BIGINT`.
- **Idempotent imports:** Unique constraint on `(symbol, date)` + `ON CONFLICT DO NOTHING` guarantees re-running the importer never creates duplicates.
- **Fact-only output:** Sentences are built deterministically with a string template (`en-IN` ₹ formatting) — no AI model is used.
- **Validation at every boundary:** Invalid symbols return `404`, duplicate watchlist additions return `409`, and malformed/missing dates on `GET /brief` return `400`/`404`.

## What I Would Improve With More Time

- Add a date picker on the brief page and a compact sector up/down summary.
- Add integration tests against a test PostgreSQL instance and GitHub Actions CI.
- Add simple caching invalidated when the watchlist changes.
- Add structured JSON logging in the importer and API.

## Approximate Time Spent

~5–6 hours across data inspection, database schema/migrations, Python importer, pure Brief engine + unit tests, NestJS API, Next.js UI, Docker setup, and documentation.
