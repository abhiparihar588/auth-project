import express from 'express';
import {
  signup,
  verifyOTP,
  login,
  logout,
  refresh,
  forgotPassword,
  resetPassword,
  resendOTP,
  googleAuthCallback,
} from '../controllers/auth.controller.js';
import {
  signupSchema,
  loginSchema,
  verifyOtpSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  resendOtpSchema,
  validateSchema,
} from '../validators/auth.validator.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import { protect } from '../middleware/auth.middleware.js';
import passport from 'passport';
import { ENV } from '../config/env.js';

const router = express.Router();

router.post('/signup', authLimiter, validateSchema(signupSchema), signup);
router.post('/verify-otp', authLimiter, validateSchema(verifyOtpSchema), verifyOTP);
router.post('/login', authLimiter, validateSchema(loginSchema), login);
router.post('/logout', protect, logout);
router.post('/refresh', refresh);
router.post('/forgot-password', authLimiter, validateSchema(forgotPasswordSchema), forgotPassword);
router.post('/reset-password', authLimiter, validateSchema(resetPasswordSchema), resetPassword);
router.post('/resend-otp', authLimiter, validateSchema(resendOtpSchema), resendOTP);

// Google OAuth
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

router.get(
  '/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: `${ENV.CLIENT_URL}/login?error=Google_OAuth_Rejected` }),
  googleAuthCallback
);

export default router;
