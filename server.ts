import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDatabase, getDatabaseMode } from './server/db/connection.ts';
import authRoutes from './server/routes/auth.ts';
import mentorRoutes from './server/routes/mentors.ts';
import studentRoutes from './server/routes/student.ts';
import alumniRoutes from './server/routes/alumni.ts';
import requestRoutes from './server/routes/requests.ts';
import opportunityRoutes from './server/routes/opportunities.ts';
import sessionRoutes from './server/routes/sessions.ts';
import guidanceRoutes from './server/routes/guidance.ts';
import notificationRoutes from './server/routes/notifications.ts';
import adminRoutes from './server/routes/admin.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  await connectDatabase();

  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  // Health & architecture info
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', database: getDatabaseMode() });
  });

  // REST API routes
  app.use('/api/auth', authRoutes);
  app.use('/api/mentors', mentorRoutes);
  app.use('/api/student', studentRoutes);
  app.use('/api/alumni', alumniRoutes);
  app.use('/api/requests', requestRoutes);
  app.use('/api/opportunities', opportunityRoutes);
  app.use('/api/sessions', sessionRoutes);
  app.use('/api/guidance', guidanceRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/admin', adminRoutes);

  // Unknown API routes return JSON 404
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AlumniConnect server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start AlumniConnect server:', err);
  process.exit(1);
});
