

import type { FastifyInstance } from 'fastify'
import { db } from '../prisma/db'
import { and } from '@prisma/orm-postgres/orm-client'

export default async function bookingRoutes(app: FastifyInstance) {

     app.get<{ Params: { hour: string } }>('/bookings/:hour', async (req, res) => {
          
          try {
               const bookings = await db.orm.public.Booking.where(
                    { id : Number(req.params.hour) }
               ).all()

               return res.send(bookings)

          } catch (error) {
               app.log.error(error)

               return res.code(500).send({
                    success: false,
                    message: 'Erro ao buscar reservas'
               })
          }

     })

}