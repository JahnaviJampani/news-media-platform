import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import { isDbConnected } from './config/db.js';
import { errorHandler, notFound } from './middleware/errorMiddleware.js';
import articleRoutes from './routes/articleRoutes.js';
import authRoutes from './routes/authRoutes.js';

// Create the Express application instance.
const app = express();

// Hide the X-Powered-By header to avoid exposing the server technology.
app.disable('x-powered-by');

// Build the list of frontend origins allowed to access the backend.
// CLIENT_URL and FRONTEND_URL can contain configured frontend URLs.
// Local Vite development is used as the fallback.
const allowedOrigins = (
  [process.env.CLIENT_URL, process.env.FRONTEND_URL]
    .filter(Boolean)
    .join(',') || 'http://localhost:5173'
)
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

// Add basic security-related HTTP headers to every response.
app.use((_req, res, next) => {
  // Prevent browsers from interpreting responses as a different content type.
  res.setHeader('X-Content-Type-Options', 'nosniff');

  // Prevent the application from being embedded inside an iframe.
  res.setHeader('X-Frame-Options', 'DENY');

  // Prevent the browser from sending referrer information.
  res.setHeader('Referrer-Policy', 'no-referrer');

  next();
});

// Configure Cross-Origin Resource Sharing (CORS).
// Requests from approved frontend origins are allowed.
// Credentials support cookie-based authentication across origins.
app.use(
  cors({
    origin(origin, callback) {
      // Allow requests without an Origin header and requests from approved origins.
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      // Reject requests from origins that are not in the allowlist.
      return callback(null, false);
    },
    credentials: true,
  })
);

// Parse incoming JSON request bodies with a maximum size of 1 MB.
app.use(express.json({ limit: '1mb' }));

// Parse cookies attached to incoming HTTP requests.
app.use(cookieParser());

// Health-check endpoint used to verify that the backend is responding
// and identify whether MongoDB or in-memory storage is currently active.
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    storage: isDbConnected() ? 'mongodb' : 'in-memory',
  });
});

// Register authentication-related API endpoints.
app.use('/api/auth', authRoutes);

// Register article-related API endpoints.
app.use('/api/articles', articleRoutes);

// Handle requests that do not match any registered route.
app.use(notFound);

// Pass application errors to the centralized error-handling middleware.
app.use(errorHandler);

// Export the configured Express application for the server entry point.
export default app;