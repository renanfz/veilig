#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/27958cee550e7627ddadcc1f93f726de74a3eebeaaee1743b47e82f3effc120c/contract';
import startContract from '../../snapshots/27958cee550e7627ddadcc1f93f726de74a3eebeaaee1743b47e82f3effc120c/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/3f28ebd7bb13fcc22a1d11fac6977f10307a069551aa5d3a1f9da333d79e4a07/contract';
import endContract from '../../snapshots/3f28ebd7bb13fcc22a1d11fac6977f10307a069551aa5d3a1f9da333d79e4a07/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addCheckConstraint({
        schema: 'public',
        table: 'Booking',
        constraint: 'booking_hour_range_6bddb1ae',
        expression: sql`"hour" BETWEEN 8 AND 17`,
      }),
      this.createIndex({
        schema: 'public',
        table: 'Booking',
        index: 'booking_active_slot_099b324b',
        columns: ['dealershipId', 'date', 'hour'],
        extras: { where: sql`("status" = 'ATIVO')`, unique: true },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
