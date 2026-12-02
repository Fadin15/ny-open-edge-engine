# NY Open Edge Engine

**Risk-first trading automation backend for the New York market session**

[![Backend CI](https://github.com/Fadin15/ny-open-edge-engine/actions/workflows/backend-ci.yml/badge.svg)](https://github.com/Fadin15/ny-open-edge-engine/actions/workflows/backend-ci.yml)

A TypeScript backend prototype designed for the MyFundedPerps builder ecosystem. The project separates trading signals, account risk checks and simulated trade records so that strategy development can proceed independently of external order execution.

## Current status

**Backend prototype — active development.** Account management, signal approval, risk validation and local trade lifecycle are implemented. External account and market retrieval is available through an API adapter; automated strategy detection, live market streaming and broker order submission are not implemented.

## Implemented capabilities

- Trading account CRUD and provider account identifiers.
- Signal lifecycle: pending, approved, rejected and executed (local trade record).
- Daily risk state, loss limits, starting-balance drawdown checks and account locking.
- Pre-trade validation of active accounts, approved signals, stop/target placement, tick prices and aggregate open-position risk.
- Serializable transactions for opening and closing local trades; unique signal-to-trade association.
- Realised P&L and risk-state updates when a trade closes.
- New York trading-date convention with an 18:00 local rollover.
- MyFundedPerps REST adapter for account and market retrieval.
- DTO validation, unit tests and GitHub Actions build/test workflow.

## Architecture

```mermaid
flowchart TD
    Client[REST API client] --> Accounts[Accounts module]
    Client --> Signals[Signals module]
    Client --> Trades[Trades module]
    Client --> Risk[Risk module]
    Client --> MFP[MyFundedPerps adapter]
    Signals --> Risk
    Trades --> Checks[Instrument and exposure checks]
    Checks --> DB[(PostgreSQL)]
    Accounts --> DB
    Signals --> DB
    Risk --> DB
    Trades --> DB
    MFP --> Provider[Provider account and market API]
```

The backend is a modular monolith. The trade service rechecks risk inside its database transaction rather than relying solely on earlier signal approval.

## Supported local instrument specifications

| Symbol | Point value | Tick size |
|---|---:|---:|
| NQ | $20 | 0.25 |
| MNQ | $2 | 0.25 |

These are internal futures specifications, not a claim that MyFundedPerps offers these exact symbols. Provider instrument mapping (including NAS100 where applicable) must be verified separately.

## Trade workflow

1. Create a local account and initialise its daily risk state.
2. Submit a signal with direction, entry, stop and optional target.
3. Approve the signal after account risk checks.
4. Open a local trade using a positive integer quantity. The service checks existing exposure plus proposed stop-based risk against remaining allowance.
5. Close the trade with a valid exit price. The service calculates gross realised P&L and updates account risk state in the same transaction.

P&L = signed price difference × quantity × point value. Fees and slippage are not currently included.

## Technology stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 24 (CI), TypeScript, ESM |
| API | NestJS 12, class-validator, Axios |
| Persistence | PostgreSQL 16, Prisma 8 RC contract-based ORM |
| Development | Docker Compose, npm |
| Quality | Jest, Oxlint, Prettier, GitHub Actions |

## Getting started

See the [backend developer guide](backend/README.md) for environment variables, database setup, API endpoints and verification commands. Use a disposable local database and sandbox-only API credentials.

## Data model

TradingAccount owns Signals, Trades and RiskStates. A Trade can reference one unique Signal. RiskState has a unique account/date pair. The source of truth is the [Prisma contract](backend/src/prisma/contract.prisma).

## Dashboard concept

![Planned dashboard mockup](dashboard-mockup.png)

*Design concept only; the frontend has not been implemented.*

## Roadmap

- [x] Backend foundation and database contract
- [x] Account, signal and local trade lifecycle
- [x] Risk checks and instrument validation
- [x] Provider account/market adapter and backend CI
- [ ] Provider symbol mapping and multi-instrument expansion
- [ ] Formalise 9:30 New York first-presented FVG strategy rules
- [ ] Market data ingestion and WebSocket integration
- [ ] Historical replay and backtesting with costs
- [ ] Sandbox order execution, reconciliation and idempotency
- [ ] Authentication, integration tests and deployment hardening
- [ ] Dashboard and reporting

## Limitations and safety

This is a development prototype, not a live trading service. Local trade records are not broker fills. The current risk model is based on realised P&L and starting balance, not a complete prop-firm trailing drawdown or live equity model. The trading-date helper is not an exchange holiday calendar. Financial fields currently use floating-point values. The running API requires a shared API key and binds to loopback; multi-user authorization and public deployment safeguards require further work. Do not expose the API publicly or use live credentials. No profitability or account-rule compliance is guaranteed.

## Author

[Fadin Ahammed KC](https://github.com/Fadin15)
