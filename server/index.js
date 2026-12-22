
import { pathToFileURL } from 'node:url';
import express from 'express';
import cors from 'cors';

import { initDatabase } from './db.js';
import authRoutes from './routes/authRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import trackingRoutes from './routes/trackingRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import chatRoutes from './routes/chatRoutes.js';

try {
  process.loadEnvFile();
} catch {}

export function createApp({ dbPath } = {}) {
  initDatabase(dbPath);

  const app = express();
  const allowedOrigin = process.env.CORS_ORIGIN?.trim();

  app.use(
    cors(allowedOrigin ? { origin: allowedOrigin } : { origin: true })
  );

  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, database: 'sqlite' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/bookings', bookingRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/tracking', trackingRoutes);
  app.use('/api/payments', paymentRoutes);
  app.use('/api/chat', chatRoutes);

  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: 'Internal server error.' });
  });

  return app;
}

const isMainModule =
  Boolean(process.argv[1]) &&
  pathToFileURL(process.argv[1]).href === import.meta.url;

if (isMainModule) {
  const port = Number(process.env.PORT || 4000);
  const app = createApp();

  app.listen(port, '127.0.0.1', () => {
    console.log(
      `Logistics SQLite API running on http://127.0.0.1:${port}`
    );
  });
}
