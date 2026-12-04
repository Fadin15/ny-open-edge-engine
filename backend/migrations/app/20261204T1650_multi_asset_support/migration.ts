#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/0ab7906b7ed6cc6bf72f063e720c00cf87ff3300457f44ae297182bd85e90c9b/contract';
import endContract from '../../snapshots/0ab7906b7ed6cc6bf72f063e720c00cf87ff3300457f44ae297182bd85e90c9b/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/34f9718d5ddba0caa7b51290e885264aff7df727aee25d470d299d603dc38619/contract';
import startContract from '../../snapshots/34f9718d5ddba0caa7b51290e885264aff7df727aee25d470d299d603dc38619/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'RiskState',
        column: col('accountEquityFloor', 'float8', { codecRef: { codecId: 'pg/float8@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Signal',
        column: col('marketId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Trade',
        column: col('contractSize', 'float8', { codecRef: { codecId: 'pg/float8@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Trade',
        column: col('executionMode', 'text', {
          notNull: true,
          default: lit('SIMULATION'),
          codecRef: { codecId: 'pg/text@1' },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Trade',
        column: col('marketId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Trade',
        column: col('sizeStep', 'float8', { codecRef: { codecId: 'pg/float8@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Trade',
        column: col('tickSize', 'float8', { codecRef: { codecId: 'pg/float8@1' } }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
