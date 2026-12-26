import jwt from 'jsonwebtoken';
import { findUserById, sanitizeUser } from '../data/userRepository.js';

// Retrieves the JWT secret from environment variables.
// A fallback secret is allowed only during development.
export function getJwtSecret() {
  const secret = process.env.JWT_SECRET?.trim();
  if (secret) return secret;

  // Prevent the application from running in production without a secure JWT secret.
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET environment variable must be set in production.');
  }

  return 'dev-news-media-secret-change-in-production';
}

// Extracts the authentication token from the request.
// Supports both the Authorization header and the authentication cookie.
function extractToken(req) {
  const authHeader = req.headers.authorization;

  // Check for a Bearer token in the Authorization header.
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }

  // Use the authentication cookie if no Bearer token is available.
  if (req.cookies?.token) {
    return req.cookies.token;
  }

  return null;
}

// Verifies the JWT and retrieves the corresponding user account.
// Returns sanitized user data without password-related fields.
async function resolveUserFromRequest(req) {
  const token = extractToken(req);
  if (!token) return null;

  // Verify the token signature and decode its payload.
  const decoded = jwt.verify(token, getJwtSecret());
  if (!decoded?.id) return null;

  // Retrieve the user associated with the ID stored in the token.
  const user = await findUserById(decoded.id);
  return user ? sanitizeUser(user) : null;
}

// Middleware that protects routes by requiring valid authentication.
// Attaches the authenticated user's details to the request object.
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

    // Make the authenticated user available to subsequent middleware and controllers.
    req.user = user;
    return next();
  } catch {
    // Reject requests when token verification or user resolution fails.
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
}

// Middleware for routes where authentication is optional.
// Continues the request even when no valid user session is available.
export async function optionalAuth(req, _res, next) {
  try {
    const user = await resolveUserFromRequest(req);
    if (user) {
      req.user = user;
    }
  } catch {
    // Ignore authentication errors because this middleware is optional.
  }

  return next();
}

// Restricts access to routes that require administrator privileges.
// Must be used after the protect middleware.
export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required.' });
  }

  return next();
}