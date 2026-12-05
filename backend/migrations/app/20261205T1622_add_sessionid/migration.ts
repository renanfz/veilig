#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/3f28ebd7bb13fcc22a1d11fac6977f10307a069551aa5d3a1f9da333d79e4a07/contract';
import startContract from '../../snapshots/3f28ebd7bb13fcc22a1d11fac6977f10307a069551aa5d3a1f9da333d79e4a07/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/ede6641b98e475d26e735975d28be7140094489138402a7626861cd945c45c9c/contract';
import endContract from '../../snapshots/ede6641b98e475d26e735975d28be7140094489138402a7626861cd945c45c9c/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropIndex({ schema: 'public', table: 'Booking', index: 'booking_active_slot_099b324b' }),
      this.addColumnWithTemporaryDefault({
        schema: 'public',
        table: 'Booking',
        column: 'sessionId',
        type: 'text',
        temporaryDefault: sql`''`,
      }),
      this.createIndex({
        schema: 'public',
        table: 'Booking',
        index: 'booking_active_slot_6b68238e',
        columns: ['sessionId', 'dealershipId', 'date', 'hour'],
        extras: { where: sql`("status" = 'ATIVO')`, unique: true },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
