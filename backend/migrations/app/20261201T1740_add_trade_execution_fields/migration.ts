#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/1935a8bc51c332dc907e67a04985a0d3dd13ffdb67774893bfc14f670c3c62ba/contract';
import startContract from '../../snapshots/1935a8bc51c332dc907e67a04985a0d3dd13ffdb67774893bfc14f670c3c62ba/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/34f9718d5ddba0caa7b51290e885264aff7df727aee25d470d299d603dc38619/contract';
import endContract from '../../snapshots/34f9718d5ddba0caa7b51290e885264aff7df727aee25d470d299d603dc38619/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'Trade',
        column: col('pointValue', 'float8', {
          notNull: true,
          default: lit(20),
          codecRef: { codecId: 'pg/float8@1' },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Trade',
        column: col('signalId', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
      }),
      this.addUnique({
        schema: 'public',
        table: 'Trade',
        constraint: 'Trade_signalId_key',
        columns: ['signalId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Trade',
        foreignKey: {
          name: 'Trade_signalId_fkey',
          columns: ['signalId'],
          references: { schema: 'public', table: 'Signal', columns: ['id'] },
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
