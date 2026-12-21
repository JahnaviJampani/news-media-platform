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

router.post('/register', register);
router.post('/admin-register', registerAdmin);
router.post('/login', login);
router.post('/google', googleLogin);
router.post('/logout', logout);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/reset-password/:token', resetPassword);
router.get('/me', protect, getMe);

export default router;