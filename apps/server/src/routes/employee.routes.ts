import { Router } from 'express';
import { getEmployees, getEmployeeById, createEmployee, updateEmployee } from '../controllers/employee.controller.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createEmployeeSchema } from '@prorg/shared';

const router = Router();
router.use(authenticate);

router.get('/', getEmployees);
router.get('/:id', getEmployeeById);
router.post('/', validate(createEmployeeSchema), createEmployee);
router.patch('/:id', updateEmployee);

export default router;
