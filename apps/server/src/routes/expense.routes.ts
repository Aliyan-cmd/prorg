import { Router } from 'express';
import { getExpenses, createExpense, approveExpense, deleteExpense } from '../controllers/expense.controller.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createExpenseSchema } from '@prorg/shared';

const router = Router();
router.use(authenticate);

router.get('/', getExpenses);
router.post('/', validate(createExpenseSchema), createExpense);
router.patch('/:id/approve', requireRole('ADMIN', 'PROJECT_MANAGER'), approveExpense);
router.delete('/:id', requireRole('ADMIN', 'PROJECT_MANAGER'), deleteExpense);

export default router;
