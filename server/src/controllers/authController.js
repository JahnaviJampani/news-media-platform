import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import {
  createUser,
  findUserByEmail,
  findUserByResetTokenHash,
  sanitizeUser,
  setPasswordResetToken,
  updateUserPasswordAndClearReset,
} from '../data/userRepository.js';
import { getJwtSecret } from '../middleware/authMiddleware.js';
import { sendPasswordResetEmail } from '../services/emailService.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getCookieOptions() {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    sameSite: isProd ? 'none' : 'lax',
    secure: isProd,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}

function signToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

function sendAuthResponse(res, statusCode, message, user) {
  const token = signToken(user);
  res.cookie('token', token, getCookieOptions());

  return res.status(statusCode).json({
    message,
    token,
    user: sanitizeUser(user),
  });
}


export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body || {};

    const trimmedName = String(name || '').trim();
    const trimmedEmail = String(email || '').trim().toLowerCase();
    const rawPassword = String(password || '');

    if (trimmedName.length < 2 || trimmedName.length > 100) {
      return res.status(400).json({
        message: 'Full name must be between 2 and 100 characters.',
      });
    }

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      return res.status(400).json({
        message: 'A valid email is required.',
      });
    }

    if (rawPassword.length < 8 || rawPassword.length > 128) {
      return res.status(400).json({
        message: 'Password must be between 8 and 128 characters.',
      });
    }

    const existingUser = await findUserByEmail(trimmedEmail);

    if (existingUser) {
      return res.status(409).json({
        message: 'An account with this email already exists.',
      });
    }

    const user = await createUser({
      name: trimmedName,
      email: trimmedEmail,
      password: rawPassword,
      role: 'user',
    });

    // Remove any existing authentication cookie.
    const { maxAge: _ignored, ...clearOptions } = getCookieOptions();
    res.clearCookie('token', clearOptions);

    // Register the reader without logging them in.
    return res.status(201).json({
      message: 'Account registered successfully.',
      user: sanitizeUser(user),
    });

  } catch (error) {
    return next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};
    const trimmedEmail = String(email || '').trim().toLowerCase();
    const rawPassword = String(password || '');

    if (!EMAIL_REGEX.test(trimmedEmail) || !rawPassword) {
      return res
        .status(400)
        .json({ message: 'Valid email and password are required.' });
    }

    const user = await findUserByEmail(trimmedEmail);
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(rawPassword, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    return sendAuthResponse(res, 200, 'Login successful.', user);
  } catch (error) {
    return next(error);
  }
}


export async function registerAdmin(req, res, next) {
  try {
    const { name, email, password } = req.body || {};
    const trimmedName = String(name || '').trim();
    const trimmedEmail = String(email || '').trim().toLowerCase();
    const rawPassword = String(password || '');

    if (trimmedName.length < 2 || trimmedName.length > 100) {
      return res.status(400).json({
        message: 'Full name must be between 2 and 100 characters.',
      });
    }

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      return res.status(400).json({
        message: 'A valid email is required.',
      });
    }

    if (rawPassword.length < 8 || rawPassword.length > 128) {
      return res.status(400).json({
        message: 'Password must be between 8 and 128 characters.',
      });
    }

    const existingUser = await findUserByEmail(trimmedEmail);

    if (existingUser) {
      return res.status(409).json({
        message: 'An account with this email already exists.',
      });
    }

    const user = await createUser({
      name: trimmedName,
      email: trimmedEmail,
      password: rawPassword,
      role: 'admin',
    });

    return sendAuthResponse(
      res,
      201,
      'Administrator account registered successfully.',
      user
    );
  } catch (error) {
    return next(error);
  }
}


export async function logout(_req, res) {
  const { maxAge: _ignored, ...clearOptions } = getCookieOptions();
  res.clearCookie('token', clearOptions);
  return res.status(200).json({ message: 'Logged out successfully.' });
}

export async function getMe(req, res) {
  return res.status(200).json({ user: req.user });
}

const RESET_TOKEN_TTL_MS = 15 * 60 * 1000;

function hashResetToken(rawToken) {
  return crypto.createHash('sha256').update(String(rawToken)).digest('hex');
}

function getAllowedClientUrls() {
  const raw = [process.env.FRONTEND_URL, process.env.CLIENT_URL]
    .filter(Boolean)
    .join(',');
  return raw
    .split(',')
    .map((u) => u.trim().replace(/\/+$/, ''))
    .filter(Boolean);
}

function resolveFrontendBaseUrl(req) {
  const allowed = getAllowedClientUrls();
  const originHeader = req.get('origin')?.trim().replace(/\/+$/, '');
  if (originHeader && allowed.includes(originHeader)) {
    return originHeader;
  }

  const refererHeader = req.get('referer')?.trim();
  if (refererHeader) {
    try {
      const refOrigin = new URL(refererHeader).origin.replace(/\/+$/, '');
      if (allowed.includes(refOrigin)) {
        return refOrigin;
      }
    } catch {
    }
  }

  return allowed[0] || 'http://localhost:5173';
}

export async function forgotPassword(req, res, next) {
  try {
    const trimmedEmail = String(req.body?.email || '').trim().toLowerCase();
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }

    const user = await findUserByEmail(trimmedEmail);
    const genericMessage =
      'If an account with that email exists, a password reset link has been sent.';

    if (!user) {
      return res.status(200).json({ message: genericMessage });
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashResetToken(rawToken);
    const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);

    await setPasswordResetToken(user.id, tokenHash, expiresAt);

    const frontendUrl = resolveFrontendBaseUrl(req);
    const resetUrl = `${frontendUrl}/reset-password/${rawToken}`;

    try {
      const result = await sendPasswordResetEmail({
        to: user.email,
        name: user.name,
        resetUrl,
        expiresInMinutes: 15,
      });

      const payload = { message: genericMessage };
      if (result?.devResetUrl && process.env.NODE_ENV === 'development') {
        payload.devResetUrl = result.devResetUrl;
      }
      return res.status(200).json(payload);
    } catch (mailError) {
      await setPasswordResetToken(user.id, null, null);
      console.error('Forgot password email failed:', {
        code: mailError.code,
        responseCode: mailError.responseCode,
        message: mailError.message,
      });
      return res.status(500).json({
        message:
          process.env.NODE_ENV === 'development'
            ? `Email error: ${mailError.message}`
            : 'Unable to send reset email right now. Please check email settings or try again later.',
      });
    }
  } catch (error) {
    return next(error);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const rawToken = String(req.params?.token || req.body?.token || '').trim();
    const newPassword = String(req.body?.password || '');

    if (!rawToken) {
      return res.status(400).json({ message: 'Reset token is required.' });
    }
    if (newPassword.length < 6 || newPassword.length > 128) {
      return res.status(400).json({
        message: 'Password must be between 6 and 128 characters.',
      });
    }

    const tokenHash = hashResetToken(rawToken);
    const user = await findUserByResetTokenHash(tokenHash);

    if (!user) {
      return res.status(400).json({
        message: 'Password reset link is invalid or has expired.',
      });
    }

    await updateUserPasswordAndClearReset(user.id, newPassword);

    return res.status(200).json({
      message: 'Password reset successful. You can now sign in with your new password.',
    });
  } catch (error) {
    return next(error);
  }
}
