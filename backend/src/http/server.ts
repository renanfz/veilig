import cors from '@fastify/cors';
import Fastify from 'fastify';
import bookingRoutes from '../routes/booking.route';
import motoRoutes from '../routes/moto.route';
import { requireSession } from '../hooks/requireSession';
import { cleanupOldBookings } from '../utils/cleanupBookings';

const app = Fastify({ logger: true });

await app.register(cors, {
  origin: [process.env.FRONT_URL!, "http://localhost:5173"],
  allowedHeaders: ["Content-Type", "x-session-id"],
  methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
});

app.decorateRequest("sessionId", "");
app.addHook("onRequest", requireSession);
app.register(bookingRoutes);
app.register(motoRoutes);
app.get('/health', async () => ({ status: 'ok' }));

void cleanupOldBookings(app.log);
setInterval(() => {
  void cleanupOldBookings(app.log);
}, 60 * 60 * 1000);

await app.listen({
  port: Number(process.env.PORT) || 3000,
  host: '0.0.0.0',
});



