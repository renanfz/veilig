

import type { FastifyInstance } from 'fastify'
import { db } from '../prisma/db'
import { Booking } from '../types'


//
export default async function bookingRoutes(app: FastifyInstance) {

     app.get<{ Params: { hour: string } }>('/bookings', async (req, res) => {

          try {
               const bookings = await db.orm.public.Booking.all()
               return res.send(bookings)
          } catch (error) {
               app.log.error(error)

               return res.code(500).send({
                    success: false,
                    message: 'Erro ao buscar reservas'
               })
          }

     })

     app.post<{ Body: Booking }>('/agenda', async (req, res) => {
          try {
               const {
                    date,
                    hour,
                    dealershipId,
                    inspectionType,
                    motoId,
                    name,
                    phone,
                    plate
               } = req.body

               const newBooking = await db.orm.public.Booking.create({
                    date,
                    hour,
                    dealershipId: Number(dealershipId),
                    inspectionType: inspectionType as 'TEMPO' | 'KM',
                    motoId: Number(motoId),
                    name,
                    phone,
                    plate
               })

               return res.code(201).send({
                    success: true,
                    data: newBooking
               })

          } catch (error: any) {
               app.log.error(error)

               if (error.sqlState == 23505) {
                    return res.code(409).send({
                         success: false,
                         message: 'Ops! Esse horário foi preenchido agora mesmo'
                    })
               }

               return res.code(500).send({
                    success: false,
                    message: 'Erro ao criar reserva'
               })
          }
     })

     app.patch<{ Params: { id: string } }>('/agendamentos/:id', async (req, res) => {
          try {
               const id = Number(req.params.id)
               if (!Number.isInteger(id) || Number(id) <= 0) {
                    return res.code(400).send({
                         title: 'Identificador inválido',
                         message: 'O ID do agendamento informado não é válido.'
                    });
               }

               const itemChanged = await db.orm.public.Booking.where({
                    id: id
               }).update({ status: 'CANCELADO' })

               if (itemChanged === null) {
                    return res.code(404).send({
                         success: false,
                         message: 'Agendamento não encontrado'
                    })
               }

               return res.code(200).send({
                    success: true,
                    data: itemChanged
               })

          } catch (error) {
               app.log.error(error)

               return res.code(500).send({
                    success: false,
                    message: 'Erro ao alterar reserva'
               })
          }
     })
}