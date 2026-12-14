import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import { isDbConnected } from './config/db.js';
import { errorHandler, notFound } from './middleware/errorMiddleware.js';
import articleRoutes from './routes/articleRoutes.js';
import authRoutes from './routes/authRoutes.js';

const app = express();

const allowedOrigin = process.env.CLIENT_URL || 'http://localhost:5173';

app.use(
  cors({
    origin: allowedOrigin,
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

