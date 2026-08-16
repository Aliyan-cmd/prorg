import { Router } from 'express';
import authRoutes from './auth.routes.js';
import projectRoutes from './project.routes.js';
import taskRoutes from './task.routes.js';
import employeeRoutes from './employee.routes.js';
import expenseRoutes from './expense.routes.js';
import { authenticate } from '../middleware/auth.js';
import { getDashboardStats } from '../controllers/project.controller.js';

const router = Router();

/**
 * Health check endpoint
 * @route GET /api/v1/health
 */
router.get('/health', (_req, res) => {
  res.json({
    success: true,
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
    },
  });
});

// Mount route modules
router.use('/auth', authRoutes);
router.use('/projects', projectRoutes);
router.use('/tasks', taskRoutes);
router.use('/employees', employeeRoutes);
router.use('/expenses', expenseRoutes);

// Dashboard — also accessible at /dashboard/stats (not under /projects prefix)
router.get('/dashboard/stats', authenticate, getDashboardStats);

// Users listing — for project manager dropdown on the frontend
router.get('/users', authenticate, async (_req, res) => {
  const { prisma } = await import('../lib/prisma.js');
  const { mockUsers } = await import('../lib/mockStore.js');
  try {
    const users = await prisma.user.findMany({
      where: { isActive: true },
      select: { id: true, firstName: true, lastName: true, email: true, role: true },
      orderBy: { firstName: 'asc' },
    });
    res.json({ success: true, data: users });
  } catch {
    res.json({
      success: true,
      data: mockUsers.map((u) => ({
        id: u.id,
        firstName: u.firstName,
        lastName: u.lastName,
        email: u.email,
        role: u.role,
      })),
    });
  }
});

export default router;
