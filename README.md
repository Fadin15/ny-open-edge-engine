# NY Open Edge Engine

**Rule-Based Trading Automation & Prop-Firm Risk Management**

NY Open Edge Engine is a proposed trading platform focused on a configurable NQ strategy around the 9:30 AM New York market session. It combines a strategy engine with independent risk checks and, subject to supported instruments and API permissions, MyFundedPerps integration.

## Project status

**Idea / pre-prototype.** The application, strategy implementation, API integration, and backtesting engine are not yet built. This repository documents the proposal and intended development plan.

## Problem

Prop-firm traders must manage execution discipline alongside daily loss limits, drawdown rules, position sizing, and open-position risk. Manual calculations and fragmented tools can make it harder to consistently check risk before placing a trade.

The project aims to bring strategy signals, pre-trade risk validation, account monitoring, and trade analytics into one workflow.

## Proposed features

- Configurable 9:30 AM New York session strategy.
- NQ market-data ingestion, subject to provider and instrument availability.
- One-minute signal processing.
- Fair Value Gap (FVG) detection after the strategy rules are formally specified.
- Position sizing and pre-trade risk validation.
- Daily loss and drawdown monitoring.
- Stop-loss and take-profit management.
- MyFundedPerps API integration, subject to sandbox access and API support.
- Historical backtesting with fees and slippage assumptions.
- Performance analytics, including expectancy, profit factor, and maximum drawdown.

## Proposed technology

- Backend: NestJS
- Language: TypeScript
- Database: PostgreSQL
- ORM: Prisma
- Frontend (planned): Next.js
- Integration (planned): MyFundedPerps REST API
- Real-time updates (planned): WebSocket
- Local development: Docker

## Proposed architecture

```text
MyFundedPerps API / Market Data Provider
                  |
                  v
       Market & Account Integration
                  |
                  v
           NestJS Application
          /        |          \
         v         v           v
   Strategy     Risk Engine   Execution
    Engine       & Validation  Adapter
         \         |           /
                  v
             PostgreSQL
                  |
                  v
          Next.js Dashboard
```

## Development roadmap

### Phase 1 — Foundation
- Set up NestJS, TypeScript, PostgreSQL, and Prisma.
- Verify sandbox access and supported API endpoints.
- Retrieve test account and market information.

### Phase 2 — Risk engine
- Implement configurable risk limits.
- Calculate position size from entry, stop distance, and risk budget.
- Validate proposed orders before submission.
- Monitor daily loss and drawdown using the account's actual rule definitions.

### Phase 3 — Strategy and research
- Formalize the user's 9:30 NY setup into unambiguous rules.
- Implement signal detection.
- Build historical tests with realistic costs and slippage.
- Evaluate out-of-sample performance before considering automation.

### Phase 4 — Sandbox execution
- Implement order lifecycle handling.
- Add safeguards for duplicate orders, stale data, API failures, and disconnects.
- Test stop-loss and take-profit behavior in sandbox.

### Phase 5 — Dashboard and reporting
- Show account status, risk utilization, positions, and trade history.
- Report expectancy, profit factor, win rate, and drawdown.

## Risk and reliability principles

- The risk engine must be independent of the strategy signal generator.
- No order should be submitted unless required risk checks pass.
- API policy responses are not a guarantee of order acceptance or account-rule compliance.
- Fail closed when account state or market data is stale or unavailable.
- Use sandbox testing before any live integration.
- Do not claim profitability until supported by reproducible testing.

## Current limitations

This is a proposal, not a functioning trading application. The exact FVG strategy rules have not yet been documented. Instrument availability, market-data access, API permissions, and applicable prop-firm rules must be verified before implementation.

## Disclaimer

No profitability or payout claims are made. Trading involves risk. Historical results do not guarantee future performance.
