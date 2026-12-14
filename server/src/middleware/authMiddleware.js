import jwt from 'jsonwebtoken';
import { findUserById, sanitizeUser } from '../data/userRepository.js';

export function getJwtSecret() {
  return process.env.JWT_SECRET || 'dev-news-media-secret-change-in-production';
}

function extractToken(req) {
  if (req.cookies?.token) {
    return req.cookies.token;
  }
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

export async function protect(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({ message: 'Authentication required.' });
    }

    const decoded = jwt.verify(token, getJwtSecret());
    const user = await findUserById(decoded.id);
    if (!user) {
      return res.status(401).json({ message: 'Invalid or expired session.' });
    }

    req.user = sanitizeUser(user);
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
}

export async function optionalAuth(req, _res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return next();
    }

    const decoded = jwt.verify(token, getJwtSecret());
    const user = await findUserById(decoded.id);
    if (user) {
      req.user = sanitizeUser(user);
    }
  } catch {
    // Ignore invalid tokens on public optional-auth routes
  }
  return next();
}

export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required.' });
  }
  return next();
}

