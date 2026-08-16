import { Router } from 'express';
import {
  login,
  register,
  getMe,
  updateProfile,
  changePassword,
} from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  loginSchema,
  registerSchema,
  updateProfileSchema,
  changePasswordSchema,
} from '@prorg/shared';

const router = Router();

/**
 * @route   POST /api/v1/auth/login
 * @desc    Authenticate user and return JWT token
 * @access  Public
 */
router.post('/login', validate(loginSchema), login);

/**
 * @route   POST /api/v1/auth/register
 * @desc    Register a new user account
 * @access  Public
 */
router.post('/register', validate(registerSchema), register);

/**
 * @route   GET /api/v1/auth/me
 * @desc    Get authenticated user's profile
 * @access  Protected
 */
router.get('/me', authenticate, getMe);

/**
 * @route   PATCH /api/v1/auth/me
 * @desc    Update authenticated user's profile (name, phone, avatar)
 * @access  Protected
 */
router.patch('/me', authenticate, validate(updateProfileSchema), updateProfile);

/**
 * @route   PATCH /api/v1/auth/me/password
 * @desc    Change authenticated user's password
 * @access  Protected
 */
router.patch('/me/password', authenticate, validate(changePasswordSchema), changePassword);

export default router;
