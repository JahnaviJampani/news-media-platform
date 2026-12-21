import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import {
  createUser,
  findUserByEmail,
  sanitizeUser,
} from '../data/userRepository.js';
import { getJwtSecret } from '../middleware/authMiddleware.js';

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
