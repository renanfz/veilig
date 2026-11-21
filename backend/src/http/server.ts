import cors from '@fastify/cors';
import Fastify from 'fastify';
import bookingRoutes from '../routes/booking.route';
import motoRoutes from '../routes/moto.route';

const app = Fastify({ logger: true });
const port = 3333

//

await app.register(cors, {
  origin: ['http://localhost:5174', 'http://localhost:5173'],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']
})

//

app.register(bookingRoutes, motoRoutes)

//

app.listen({ port }).then(() => {
  console.log('HTTP server running!')
})

