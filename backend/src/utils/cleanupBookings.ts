import type { FastifyInstance } from 'fastify';
import { db } from '../prisma/db';

export async function cleanupOldBookings(log: FastifyInstance['log']) {
  try {
    const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const deletedCount = await db.orm.public.Booking
      .where((booking) => booking.createdAt.lt(cutoff))
      .deleteAndCount();

    log.info({ deletedCount }, 'Limpeza de reservas antigas concluida');
  } catch (error) {
    log.error({ err: error }, 'Falha ao limpar reservas antigas');
  }
}
