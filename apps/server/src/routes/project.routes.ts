import { Router } from 'express';
import {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  getDashboardStats,
  changeProjectStatus,
  archiveProject,
} from '../controllers/project.controller.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createProjectSchema, updateProjectSchema } from '@prorg/shared';
import { z } from 'zod';

const router = Router();

// All project routes require authentication
router.use(authenticate);

// ── Dashboard ─────────────────────────────────────────────────────────────────

/**
 * @route   GET /api/v1/dashboard/stats
 * @desc    Get aggregated dashboard statistics
 * @access  Protected
 */
router.get('/dashboard/stats', getDashboardStats);

// ── Project CRUD ──────────────────────────────────────────────────────────────

/**
 * @route   GET /api/v1/projects
 * @desc    List projects with search, filter, sort, and pagination
 * @access  Protected
 */
router.get('/', getProjects);

/**
 * @route   GET /api/v1/projects/:id
 * @desc    Get a single project with full details
 * @access  Protected
 */
router.get('/:id', getProjectById);

/**
 * @route   POST /api/v1/projects
 * @desc    Create a new project
 * @access  ADMIN, PROJECT_MANAGER
 */
router.post(
  '/',
  requireRole('ADMIN', 'PROJECT_MANAGER'),
  validate(createProjectSchema),
  createProject
);

/**
 * @route   PATCH /api/v1/projects/:id
 * @desc    Update project details
 * @access  ADMIN, PROJECT_MANAGER
 */
router.patch(
  '/:id',
  requireRole('ADMIN', 'PROJECT_MANAGER'),
  validate(updateProjectSchema),
  updateProject
);

/**
 * @route   PATCH /api/v1/projects/:id/status
 * @desc    Change project status (Planning→Active→On Hold→Completed/Cancelled)
 * @access  ADMIN, PROJECT_MANAGER
 */
const statusSchema = z.object({
  status: z.enum(['PLANNING', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'CANCELLED']),
});

router.patch(
  '/:id/status',
  requireRole('ADMIN', 'PROJECT_MANAGER'),
  validate(statusSchema),
  changeProjectStatus
);

/**
 * @route   PATCH /api/v1/projects/:id/archive
 * @desc    Archive a project (sets status to CANCELLED)
 * @access  ADMIN, PROJECT_MANAGER
 */
router.patch('/:id/archive', requireRole('ADMIN', 'PROJECT_MANAGER'), archiveProject);

/**
 * @route   DELETE /api/v1/projects/:id
 * @desc    Permanently delete a project (cascades to all related records)
 * @access  ADMIN only
 */
router.delete('/:id', requireRole('ADMIN'), deleteProject);

export default router;
