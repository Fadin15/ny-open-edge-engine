#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/1935a8bc51c332dc907e67a04985a0d3dd13ffdb67774893bfc14f670c3c62ba/contract';
import endContract from '../../snapshots/1935a8bc51c332dc907e67a04985a0d3dd13ffdb67774893bfc14f670c3c62ba/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/920a87b50729a867e21706dd0fa5c3739e273a84ed89eb2f3525633b2d6ef85c/contract';
import startContract from '../../snapshots/920a87b50729a867e21706dd0fa5c3739e273a84ed89eb2f3525633b2d6ef85c/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropTable({ schema: 'public', table: 'Post' }),
      this.dropTable({ schema: 'public', table: 'User' }),
      this.createTable({
        schema: 'public',
        table: 'RiskState',
        columns: [
          col('accountId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('currentBalance', 'float8', { notNull: true, codecRef: { codecId: 'pg/float8@1' } }),
          col('dailyLossLimit', 'float8', { notNull: true, codecRef: { codecId: 'pg/float8@1' } }),
          col('dailyPnL', 'float8', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/float8@1' },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('isLocked', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('maxDrawdown', 'float8', { notNull: true, codecRef: { codecId: 'pg/float8@1' } }),
          col('startingBalance', 'float8', { notNull: true, codecRef: { codecId: 'pg/float8@1' } }),
          col('tradingDate', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Signal',
        columns: [
          col('accountId', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('direction', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('entryPrice', 'float8', { codecRef: { codecId: 'pg/float8@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('rejectionReason', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('setup', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('PENDING'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('stopLoss', 'float8', { codecRef: { codecId: 'pg/float8@1' } }),
          col('symbol', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('takeProfit', 'float8', { codecRef: { codecId: 'pg/float8@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Trade',
        columns: [
          col('accountId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('direction', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('entryPrice', 'float8', { notNull: true, codecRef: { codecId: 'pg/float8@1' } }),
          col('entryTime', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('exitPrice', 'float8', { codecRef: { codecId: 'pg/float8@1' } }),
          col('exitTime', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('pnl', 'float8', { codecRef: { codecId: 'pg/float8@1' } }),
          col('quantity', 'float8', { notNull: true, codecRef: { codecId: 'pg/float8@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('OPEN'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('stopLoss', 'float8', { codecRef: { codecId: 'pg/float8@1' } }),
          col('symbol', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('takeProfit', 'float8', { codecRef: { codecId: 'pg/float8@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'TradingAccount',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('externalId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('name', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('provider', 'text', {
            notNull: true,
            default: lit('MyFundedPerps'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('status', 'text', {
            notNull: true,
            default: lit('ACTIVE'),
            codecRef: { codecId: 'pg/text@1' },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'RiskState',
        constraint: 'RiskState_accountId_tradingDate_key',
        columns: ['accountId', 'tradingDate'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'TradingAccount',
        constraint: 'TradingAccount_externalId_key',
        columns: ['externalId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'RiskState',
        index: 'RiskState_accountId_idx_cbfb3085',
        columns: ['accountId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Signal',
        index: 'Signal_accountId_idx_cbfb3085',
        columns: ['accountId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Signal',
        index: 'Signal_status_idx_e98638ab',
        columns: ['status'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Signal',
        index: 'Signal_symbol_createdAt_idx_f77e94af',
        columns: ['symbol', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Trade',
        index: 'Trade_accountId_idx_cbfb3085',
        columns: ['accountId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Trade',
        index: 'Trade_accountId_status_idx_ed560107',
        columns: ['accountId', 'status'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Trade',
        index: 'Trade_symbol_entryTime_idx_d8495d2e',
        columns: ['symbol', 'entryTime'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'TradingAccount',
        index: 'TradingAccount_provider_idx_faf3af28',
        columns: ['provider'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'RiskState',
        foreignKey: {
          name: 'RiskState_accountId_fkey',
          columns: ['accountId'],
          references: { schema: 'public', table: 'TradingAccount', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Signal',
        foreignKey: {
          name: 'Signal_accountId_fkey',
          columns: ['accountId'],
          references: { schema: 'public', table: 'TradingAccount', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Trade',
        foreignKey: {
          name: 'Trade_accountId_fkey',
          columns: ['accountId'],
          references: { schema: 'public', table: 'TradingAccount', columns: ['id'] },
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
