import jwt from 'jsonwebtoken';
import { findUserById, sanitizeUser } from '../data/userRepository.js';

export function getJwtSecret() {
  const secret = process.env.JWT_SECRET?.trim();
  if (secret) return secret;

  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET environment variable must be set in production.');
  }

  return 'dev-news-media-secret-change-in-production';
}

function extractToken(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }

  if (req.cookies?.token) {
    return req.cookies.token;
  }

  return null;
}

async function resolveUserFromRequest(req) {
  const token = extractToken(req);
  if (!token) return null;

  const decoded = jwt.verify(token, getJwtSecret());
  if (!decoded?.id) return null;

  const user = await findUserById(decoded.id);
  return user ? sanitizeUser(user) : null;
}

export async function protect(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({ message: 'Authentication required.' });
    }

    const user = await resolveUserFromRequest(req);
    if (!user) {
      return res.status(401).json({ message: 'Invalid or expired session.' });
    }

    req.user = user;
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
}

export async function optionalAuth(req, _res, next) {
  try {
    const user = await resolveUserFromRequest(req);
    if (user) {
      req.user = user;
    }
  } catch {
    // Ignore invalid or expired tokens on public optional-auth routes.
  }

  return next();
}

export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required.' });
  }
  return next();
}
