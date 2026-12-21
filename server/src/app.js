import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import { isDbConnected } from './config/db.js';
import { errorHandler, notFound } from './middleware/errorMiddleware.js';
import articleRoutes from './routes/articleRoutes.js';
import authRoutes from './routes/authRoutes.js';

const app = express();

app.disable('x-powered-by');

const allowedOrigins = (
  [process.env.CLIENT_URL, process.env.FRONTEND_URL]
    .filter(Boolean)
    .join(',') || 'http://localhost:5173'
)
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  next();
});

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    storage: isDbConnected() ? 'mongodb' : 'in-memory',
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/articles', articleRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
