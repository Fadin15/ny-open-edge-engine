# NY Open Edge Engine — Backend

NestJS 12 modular REST API using TypeScript ESM and the Prisma 8 RC contract-based ORM.

## Local development

Requirements: Node.js 24 (matching CI), npm, Docker Compose and PostgreSQL 15+ (Compose uses 16).

From the repository root, start the local database:

```bash
cp .env.example .env
# Set POSTGRES_PASSWORD in the root .env first.
docker compose up -d
cd backend
npm ci
cp .env.example .env
```

Use separate root and backend .env files. On PowerShell, use `Copy-Item .env.example .env`. Configure the environment before starting the API. Match DATABASE_URL to your local database credentials; set the Compose password before use; existing database volumes retain their original password and restrict database access to your local machine.

| Variable | Purpose |
|---|---|
| DATABASE_URL | PostgreSQL connection string |
| MFP_API_BASE_URL | Provider sandbox API base URL |
| MFP_API_KEY | Sandbox bearer token |
| MFP_DEFAULT_ACCOUNT_ID | Default external account identifier |
| EDGE_API_KEY | Local API authentication secret (at least 32 characters) |
| PORT | Optional HTTP port; defaults to 3001 |

The provider adapter requires a base URL and key at startup. Never commit actual credentials.

## Database

The project uses Prisma 8 RC commands, not the standard Prisma 7 client workflow. See [Prisma tooling notes](prisma-8.md).

```bash
npx prisma contract emit
npx prisma migration status
```

For a new disposable database, the bundled Prisma guide documents `npx prisma db init`. Review the migration status and installed CLI help before applying migrations to an existing database. Do not reset a database containing valuable records.

```bash
npm run start:dev
```

## API reference

Base URL: http://localhost:3001. All requests to the running server require the x-api-key header. The server binds to loopback only.

| Method | Path | Purpose |
|---|---|---|
| POST | /accounts | Create local account |
| GET | /accounts | List local accounts |
| GET | /accounts/:id | Retrieve account |
| PATCH | /accounts/:id | Update account |
| DELETE | /accounts/:id | Remove account |
| POST | /risk/initialize | Initialise daily risk state |
| GET | /risk/:accountId | Retrieve today's risk state |
| GET | /risk/:accountId/check | Check risk limits |
| POST | /signals | Create pending signal |
| GET | /signals | List signals |
| POST | /signals/:id/approve | Approve after risk check |
| POST | /signals/:id/reject | Reject with reason |
| POST | /trades/open | Open local trade from approved signal |
| POST | /trades/:id/close | Close local trade and update risk |
| GET | /trades | List trades |
| GET | /trades/account/:accountId | List account trades |
| GET | /mfp/accounts | Retrieve provider accounts |
| GET | /mfp/account | Retrieve default provider account |
| GET | /mfp/accounts/:id | Retrieve provider account |
| GET | /mfp/markets | Retrieve provider markets |

Request bodies are defined in the feature modules' DTO directories. Global validation rejects unexpected DTO properties.

## Verification

```bash
npm run build
npm test -- --runInBand
npm run lint
npm run test:cov
```

The [CI workflow](../.github/workflows/backend-ci.yml) installs dependencies, builds the backend and runs Jest with placeholder provider/database settings. Passing CI is not evidence of real provider connectivity or database integration testing.

## Source layout

- `src/accounts`: local trading accounts
- `src/risk`: daily risk state and account checks
- `src/signals`: signal validation and lifecycle
- `src/trades`: transactional local trade lifecycle
- `src/mfp`: provider REST adapter
- `src/common`: market specifications and trading-date helper
- `src/prisma`: contract and database access
- `migrations`: versioned database changes

See the [project overview](../README.md) for architecture, roadmap and limitations.
