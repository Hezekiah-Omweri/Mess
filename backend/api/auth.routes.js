import express from 'express';
import { registerUser, authUser, forgotPassword, resetPassword, verifyTwoFactorCode, getMe, checkUsername } from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', authUser);
router.post('/forgot-password', forgotPassword);
router.put('/reset-password/:token', resetPassword);
router.post('/verify-2fa', verifyTwoFactorCode);
router.get('/check-username/:username', checkUsername);
router.get('/me', protect, getMe);

export default router;
