#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/27958cee550e7627ddadcc1f93f726de74a3eebeaaee1743b47e82f3effc120c/contract';
import endContract from '../../snapshots/27958cee550e7627ddadcc1f93f726de74a3eebeaaee1743b47e82f3effc120c/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'public',
        table: 'Booking',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('date', 'date', { notNull: true, codecRef: { codecId: 'pg/date-string@1' } }),
          col('dealershipId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('hour', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('inspectionType', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('motoId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('phone', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('plate', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('ATIVO'),
            codecRef: { codecId: 'pg/text@1' },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'Booking_inspectionType_check_43b45dfe',
            sql`"inspectionType" IN ('TEMPO', 'KM')`,
          ),
          checkExpression('Booking_status_check_3baba8ad', sql`"status" IN ('ATIVO', 'CANCELADO')`),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'Dealership',
        columns: [
          col('city', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression('Dealership_city_check_afdfa68a', sql`"city" IN ('JUNDIAI', 'CAMPINAS')`),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'Moto',
        columns: [
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Booking',
        index: 'Booking_dealershipId_idx_7fd212c4',
        columns: ['dealershipId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Booking',
        index: 'Booking_motoId_idx_cae92769',
        columns: ['motoId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Booking',
        foreignKey: {
          name: 'Booking_dealershipId_fkey',
          columns: ['dealershipId'],
          references: { schema: 'public', table: 'Dealership', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Booking',
        foreignKey: {
          name: 'Booking_motoId_fkey',
          columns: ['motoId'],
          references: { schema: 'public', table: 'Moto', columns: ['id'] },
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
