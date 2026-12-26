
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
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

// Initializes the Google OAuth client using the configured client ID.
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Defines the email format used for basic email validation.
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Sets the validity period of password reset tokens to 15 minutes.
const RESET_TOKEN_TTL_MS = 15 * 60 * 1000;

// Returns cookie settings based on the current application environment.
function getCookieOptions() {
  const isProd = process.env.NODE_ENV === 'production';

  return {
    httpOnly: true,
    sameSite: isProd ? 'none' : 'lax',
    secure: isProd,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}

// Generates a signed JWT containing the user's ID and role.
function signToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

// Generates an authentication response, sets the JWT cookie,
// and returns the sanitized user details.
function sendAuthResponse(res, statusCode, message, user) {
  const token = signToken(user);

  res.cookie('token', token, getCookieOptions());

  return res.status(statusCode).json({
    message,
    token,
    user: sanitizeUser(user),
  });
}

// Registers a new reader account after validating the submitted details.
export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body || {};

    // Normalizes user input before performing validation.
    const trimmedName = String(name || '').trim();
    const trimmedEmail = String(email || '').trim().toLowerCase();
    const rawPassword = String(password || '');

    // Validates the user's full name.
    if (trimmedName.length < 2 || trimmedName.length > 100) {
      return res.status(400).json({
        message: 'Full name must be between 2 and 100 characters.',
      });
    }

    // Checks whether the supplied email follows the expected format.
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      return res.status(400).json({
        message: 'A valid email is required.',
      });
    }

    // Enforces the allowed password length.
    if (rawPassword.length < 8 || rawPassword.length > 128) {
      return res.status(400).json({
        message: 'Password must be between 8 and 128 characters.',
      });
    }

    // Prevents registration with an email that is already in use.
    const existingUser = await findUserByEmail(trimmedEmail);

    if (existingUser) {
      return res.status(409).json({
        message: 'An account with this email already exists.',
      });
    }

    // Creates a new account with the default reader role.
    const user = await createUser({
      name: trimmedName,
      email: trimmedEmail,
      password: rawPassword,
      role: 'user',
    });

    // Register the reader without logging them in.
    const { maxAge: _ignored, ...clearOptions } = getCookieOptions();
    res.clearCookie('token', clearOptions);

    return res.status(201).json({
      message: 'Account registered successfully.',
      user: sanitizeUser(user),
    });
  } catch (error) {
    return next(error);
  }
}

// Authenticates a user using their registered email and password.
export async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};

    // Normalizes the email and prepares the submitted password.
    const trimmedEmail = String(email || '').trim().toLowerCase();
    const rawPassword = String(password || '');

    // Ensures valid login credentials have been provided.
    if (!EMAIL_REGEX.test(trimmedEmail) || !rawPassword) {
      return res.status(400).json({
        message: 'Valid email and password are required.',
      });
    }

    const user = await findUserByEmail(trimmedEmail);

    // Google-only accounts do not have a local password.
    if (!user || !user.passwordHash) {
      return res.status(401).json({
        message: 'Invalid email or password.',
      });
    }

    // Compares the submitted password with the stored password hash.
    const isMatch = await bcrypt.compare(rawPassword, user.passwordHash);

    if (!isMatch) {
      return res.status(401).json({
        message: 'Invalid email or password.',
      });
    }

    // Creates the authentication session after successful verification.
    return sendAuthResponse(res, 200, 'Login successful.', user);
  } catch (error) {
    return next(error);
  }
}

// Registers an administrator account using a valid invitation code.
export async function registerAdmin(req, res, next) {
  try {
    const { name, email, password, inviteCode } = req.body || {};

    // Normalizes the submitted registration details.
    const trimmedName = String(name || '').trim();
    const trimmedEmail = String(email || '').trim().toLowerCase();
    const rawPassword = String(password || '');
    const enteredCode = String(inviteCode || '').trim();

    // Retrieves the expected administrator invitation code from environment variables.
    const expectedCode = process.env.ADMIN_INVITE_CODE?.trim();

    // Prevents admin registration when the invitation code is not configured.
    if (!expectedCode) {
      return res.status(500).json({
        message: 'Admin registration is currently unavailable.',
      });
    }

    // Verifies the invitation code before allowing admin registration.
    if (!enteredCode || enteredCode !== expectedCode) {
      return res.status(403).json({
        message: 'Invalid admin invitation code.',
      });
    }

    // Validates the administrator's full name.
    if (trimmedName.length < 2 || trimmedName.length > 100) {
      return res.status(400).json({
        message: 'Full name must be between 2 and 100 characters.',
      });
    }

    // Validates the administrator's email address.
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      return res.status(400).json({
        message: 'A valid email is required.',
      });
    }

    // Enforces the allowed password length.
    if (rawPassword.length < 8 || rawPassword.length > 128) {
      return res.status(400).json({
        message: 'Password must be between 8 and 128 characters.',
      });
    }

    // Checks whether an account already exists with the supplied email.
    const existingUser = await findUserByEmail(trimmedEmail);

    if (existingUser) {
      return res.status(409).json({
        message: 'An account with this email already exists.',
      });
    }

    // Creates the account with the administrator role.
    const user = await createUser({
      name: trimmedName,
      email: trimmedEmail,
      password: rawPassword,
      role: 'admin',
    });

    // Register the admin without automatically logging them in.
    const { maxAge: _ignored, ...clearOptions } = getCookieOptions();
    res.clearCookie('token', clearOptions);

    return res.status(201).json({
      message: 'Administrator account registered successfully.',
      user: sanitizeUser(user),
    });
  } catch (error) {
    return next(error);
  }
}

// Clears the authentication cookie to end the current session.
export async function logout(_req, res) {
  const { maxAge: _ignored, ...clearOptions } = getCookieOptions();

  res.clearCookie('token', clearOptions);

  return res.status(200).json({
    message: 'Logged out successfully.',
  });
}

// Returns the currently authenticated user's details.
export async function getMe(req, res) {
  return res.status(200).json({ user: req.user });
}

// Generates a SHA-256 hash of a password reset token for secure storage.
function hashResetToken(rawToken) {
  return crypto.createHash('sha256').update(String(rawToken)).digest('hex');
}

// Collects the permitted frontend URLs from environment configuration.
function getAllowedClientUrls() {
  const raw = [process.env.FRONTEND_URL, process.env.CLIENT_URL]
    .filter(Boolean)
    .join(',');

  return raw
    .split(',')
    .map((u) => u.trim().replace(/\/+$/, ''))
    .filter(Boolean);
}

// Resolves the frontend base URL using the request origin or referer,
// falling back to the configured frontend URL.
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
      // Fall back to the configured frontend URL.
    }
  }

  return allowed[0] || 'http://localhost:5173';
}

// Handles password reset requests and sends a time-limited reset link.
export async function forgotPassword(req, res, next) {
  try {
    // Normalizes and validates the email address submitted by the user.
    const trimmedEmail = String(req.body?.email || '').trim().toLowerCase();

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      return res.status(400).json({
        message: 'Please enter a valid email address.',
      });
    }

    const user = await findUserByEmail(trimmedEmail);

    // Uses the same response for existing and non-existing accounts
    // to avoid revealing whether an email is registered.
    const genericMessage =
      'If an account with that email exists, a password reset link has been sent.';

    if (!user) {
      return res.status(200).json({ message: genericMessage });
    }

    // Generates a secure random token and stores only its hash.
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashResetToken(rawToken);
    const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);

    await setPasswordResetToken(user.id, tokenHash, expiresAt);

    // Builds the password reset URL using an allowed frontend address.
    const frontendUrl = resolveFrontendBaseUrl(req);
    const resetUrl = `${frontendUrl}/reset-password/${rawToken}`;

    try {
      // Sends the password reset email to the registered user.
      const result = await sendPasswordResetEmail({
        to: user.email,
        name: user.name,
        resetUrl,
        expiresInMinutes: 15,
      });

      const payload = { message: genericMessage };

      // Includes the reset URL in the response only during development.
      if (result?.devResetUrl && process.env.NODE_ENV === 'development') {
        payload.devResetUrl = result.devResetUrl;
      }

      return res.status(200).json(payload);
    } catch (mailError) {
      // Clears the stored reset token if email delivery fails.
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

// Verifies a password reset token and updates the user's password.
export async function resetPassword(req, res, next) {
  try {
    // Retrieves the reset token from the URL parameter or request body.
    const rawToken = String(req.params?.token || req.body?.token || '').trim();
    const newPassword = String(req.body?.password || '');

    if (!rawToken) {
      return res.status(400).json({
        message: 'Reset token is required.',
      });
    }

    // Validates the new password length.
    if (newPassword.length < 6 || newPassword.length > 128) {
      return res.status(400).json({
        message: 'Password must be between 6 and 128 characters.',
      });
    }

    // Hashes the token before looking up the associated account.
    const tokenHash = hashResetToken(rawToken);
    const user = await findUserByResetTokenHash(tokenHash);

    // Rejects invalid or expired password reset tokens.
    if (!user) {
      return res.status(400).json({
        message: 'Password reset link is invalid or has expired.',
      });
    }

    // Updates the password and clears the reset token after successful verification.
    await updateUserPasswordAndClearReset(user.id, newPassword);

    return res.status(200).json({
      message: 'Password reset successful. You can now sign in with your new password.',
    });
  } catch (error) {
    return next(error);
  }
}

// Authenticates a reader using a Google OAuth credential.
export async function googleLogin(req, res, next) {
  try {
    const { credential } = req.body || {};

    // Ensures that a Google credential has been supplied.
    if (!credential || typeof credential !== 'string') {
      return res.status(400).json({
        message: 'Google credential is required.',
      });
    }

    // Checks whether Google OAuth is configured on the backend.
    if (!process.env.GOOGLE_CLIENT_ID) {
      return res.status(500).json({
        message: 'Google sign-in is not configured.',
      });
    }

    let payload;

    try {
      // Verifies the Google ID token against the configured client ID.
      const ticket = await googleClient.verifyIdToken({
        idToken: credential,
        audience: process.env.GOOGLE_CLIENT_ID,
      });

      payload = ticket.getPayload();
    } catch {
      return res.status(401).json({
        message: 'Invalid Google credential. Please try again.',
      });
    }

    // Requires a valid Google account ID and verified email address.
    if (!payload?.sub || !payload.email || !payload.email_verified) {
      return res.status(401).json({
        message: 'A verified Google account is required.',
      });
    }

    const email = payload.email.trim().toLowerCase();

    // Checks whether an account already exists with the Google email.
    let user = await findUserByEmail(email);

    if (user) {
      // Restricts Google sign-in to reader accounts.
      if (user.role !== 'user') {
        return res.status(403).json({
          message: 'Please use the administrator login.',
        });
      }

      // Prevents linking a different Google account to an existing email account.
      if (user.googleId !== payload.sub) {
        return res.status(409).json({
          message:
            'An account already exists with this email. Please sign in using your password.',
        });
      }
    } else {
      // Creates a new reader account when no matching account exists.
      user = await createUser({
        name: payload.name || email.split('@')[0],
        email,
        googleId: payload.sub,
        role: 'user',
      });
    }

    // Creates the application authentication session after successful Google verification.
    return sendAuthResponse(
      res,
      200,
      'Google sign-in successful.',
      user
    );
  } catch (error) {
    return next(error);
  }
}
