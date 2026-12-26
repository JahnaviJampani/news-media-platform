import { Router } from 'express';
import {
  forgotPassword,
  getMe,
  googleLogin,
  login,
  logout,
  register,
  registerAdmin,
  resetPassword,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

// Registers a new reader account.
router.post('/register', register);

// Registers a new administrator account.
router.post('/admin-register', registerAdmin);

// Authenticates a user with email and password.
router.post('/login', login);

// Handles Google OAuth authentication.
router.post('/google', googleLogin);

// Logs out the current user by clearing the authentication session.
router.post('/logout', logout);

// Initiates the password recovery process by requesting a reset link.
router.post('/forgot-password', forgotPassword);

// Resets the user's password using the supplied token in the request body.
router.post('/reset-password', resetPassword);

// Resets the user's password using the token provided in the URL.
router.post('/reset-password/:token', resetPassword);

// Retrieves the currently authenticated user's profile.
// Requires a valid authentication token.
router.get('/me', protect, getMe);

export default router;