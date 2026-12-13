

import type { FastifyInstance } from 'fastify'
import { db } from '../prisma/db'
import { Booking } from '../types'
import { SLOTS } from '../config/slots'
import { validDate, minBookableDate } from '../utils/defs'
import { availableMemory } from 'node:process'


//
export default async function bookingRoutes(app: FastifyInstance) {

     app.get('/bookings', async (req, res) => {

          try {
               const bookings = await db.orm.public.Booking
                    .where({ sessionId: req.sessionId })
                    .select('id', 'date', 'hour', 'inspectionType', 'plate', 'status', 'sessionId')
                    .include('moto', (moto) => moto.select('name'))
                    .include('dealership', (dealership) => dealership.select('name'))
                    .all()
               return res.send(bookings)
          } catch (error) {
               app.log.error(error)

               return res.code(500).send({
                    success: false,
                    message: 'Erro ao buscar reservas'
               })
          }

     })

     app.get<{
          Params: { dealershipId: string }
          Querystring: { date: string }
     }>('/dealerships/:dealershipId/availability', async (req, res) => {

          const id = Number(req.params.dealershipId)
          const date = String(req.query.date)

          try {
               if (!Number.isInteger(id) || id <= 0) {
                    return res.code(400).send({
                         success: false,
                         message: 'O ID da concessionária informado não é válido.'
                    })
               }

               if (!validDate(date)) {
                    return res.code(400).send({
                         success: false,
                         message: 'A data informada não é válida.'
                    })
               }

               
               const dealership = await db.orm.public.Dealership.where({ id }).first()

               if (!dealership) {
                    return res.code(404).send({
                         success: false,
                         message: 'Concessionária não encontrada.'
                    })
               }

               const bookings = await db.orm.public.Booking.where({
                    dealershipId: id, date, status: 'ATIVO', sessionId: req.sessionId
               }).select('hour').all()

               const occupied = bookings.map(b => b.hour)
               const free = SLOTS.filter(h => !occupied.includes(h))

               return res.send({
                    success: true,
                    data: { date, dealershipId: id, availableHours: free }
               })
          } catch (error) {
               app.log.error(error)

               return res.code(500).send({
                    success: false,
                    message: 'Erro ao buscar horários.'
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

                if (typeof date !== 'string' || !validDate(date) || date < minBookableDate()) {
                     return res.code(400).send({
                          success: false,
                          message: 'Agendamentos só podem ser feitos a partir de amanhã.'
                     })
                }

               const newBooking = await db.orm.public.Booking.create({
                    sessionId: req.sessionId,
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

          } catch (error: unknown) {
               req.log.error({ err: error })

               if (
                    typeof error === 'object' &&
                    error !== null &&
                    'sqlState' in error &&
                    error.sqlState === '23505' &&
                    'constraint' in error &&
                    typeof error.constraint === 'string' &&
                    error.constraint.startsWith('booking_active_slot')
               ) {
                    return res.code(409).send({
                         success: false,
                         message: 'Este horário já foi reservado para esta sessão.'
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
                    id: id,
                    sessionId: req.sessionId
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