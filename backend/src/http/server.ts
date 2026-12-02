import cors from '@fastify/cors';
import Fastify from 'fastify';
import bookingRoutes from '../routes/booking.route';
import motoRoutes from '../routes/moto.route';

const app = Fastify({ logger: true });

await app.register(cors, {
  origin: ['http://localhost:5174', 'http://localhost:5173', ...(process.env.FRONT_URL ? [process.env.FRONT_URL] : [])],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']
})

app.register(bookingRoutes);
app.register(motoRoutes);
app.get('/health', async () => ({ status: 'ok' }));

await app.listen({
  port: Number(process.env.PORT) || 3000,
  host: '0.0.0.0',
});