import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import prisma from './config/prisma';
import authRoutes from './routes/auth.routes';
import customerRoutes from './routes/customer.routes';
import emiRoutes from './routes/emi.routes';
import whatsappRoutes from './routes/whatsapp.routes';
import usersRoutes from './routes/users.routes';
import erpRoutes from './routes/erp.routes';
import websiteRoutes from './routes/website.routes';
import settingsRoutes from './routes/settings.routes';
import './jobs/reminderJob';
import './jobs/scheduler';

dotenv.config();
const app = express();
app.set('trust proxy', 1);

const normalizeOrigins = (val?: string) =>
  (val || '')
    .split(',')
    .map((s) => s.trim().replace(/\/$/, ''))
    .filter(Boolean);

const allowedOrigins = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5174',
  'http://localhost:5175',
  'http://127.0.0.1:5175',
  ...normalizeOrigins(process.env.CLIENT_URL),
  ...normalizeOrigins(process.env.WEBSITE_URL),
];

app.use(helmet());
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);
app.use(
  express.json({
    limit: '10mb',
    verify: (req: any, _res, buf) => {
      req.rawBody = buf.toString('utf8');
    },
  })
);
app.use(cookieParser());
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 500 }));

app.use('/api/auth', authRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/emi', emiRoutes);
app.use('/api/whatsapp', whatsappRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/erp', erpRoutes);
app.use('/api/website', websiteRoutes);
app.use('/api/settings', settingsRoutes);

app.get('/', (_req, res) => {
  res.json({ service: 'Nathan & Co ERP API', status: 'ok' });
});

app.get('/api/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ ok: true, database: 'connected', redisConfigured: Boolean(process.env.REDIS_URL) });
  } catch (e: any) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

app.listen(process.env.PORT || 5000, () =>
  console.log(`Server running on ${process.env.PORT || 5000}`)
);
