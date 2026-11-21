import type { FastifyInstance } from 'fastify'
import { db } from '../prisma/db'


export default async function motoRoutes(app: FastifyInstance) {

     app.get('/motos', async (req, res) => {

          try {
               const motos = await db.orm.public.Moto.all()
               return res.send(motos)
          } catch (error) {
               app.log.error(error)

               return res.code(500).send({
                    success: false,
                    message: 'Erro ao buscar os modelos de moto'
               })
          }
     })
}