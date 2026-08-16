import { z } from 'zod';

// Auth schemas
export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  role: z
    .enum(['ADMIN', 'PROJECT_MANAGER', 'SITE_ENGINEER', 'ACCOUNTANT', 'EMPLOYEE', 'ENGINEER', 'VIEWER'])
    .optional()
    .default('EMPLOYEE'),
});

export const updateProfileSchema = z.object({
  firstName: z.string().min(1, 'First name is required').optional(),
  lastName: z.string().min(1, 'Last name is required').optional(),
  phone: z.string().optional(),
  avatarUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'New password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Must contain at least one number'),
  confirmPassword: z.string().min(1, 'Please confirm your new password'),
}).refine((d) => d.newPassword === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

// Project schemas
export const createProjectSchema = z.object({
  name: z.string().min(1, 'Project name is required').max(200),
  code: z.string().max(50).optional(),
  description: z.string().optional(),
  client: z.string().min(1, 'Client name is required'),
  location: z.string().min(1, 'Location is required'),
  status: z
    .enum(['PLANNING', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'CANCELLED'])
    .optional()
    .default('PLANNING'),
  startDate: z.string().min(1, 'Start date is required'),
  expectedEndDate: z.string().min(1, 'Expected end date is required'),
  budget: z.number().positive('Budget must be a positive number'),
  projectManagerId: z.string().min(1, 'Project manager is required'),
});

export const updateProjectSchema = createProjectSchema.partial().extend({
  actualEndDate: z.string().optional(),
  progressPercentage: z.number().min(0).max(100).optional(),
  totalSpent: z.number().min(0).optional(),
});

export const listProjectsSchema = z.object({
  search: z.string().optional(),
  status: z.union([
    z.enum(['PLANNING', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'CANCELLED']),
    z.array(z.enum(['PLANNING', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'CANCELLED'])),
  ]).optional(),
  page: z.coerce.number().positive().optional().default(1),
  limit: z.coerce.number().positive().max(100).optional().default(20),
  sortBy: z.enum(['name', 'budget', 'startDate', 'progressPercentage', 'status', 'createdAt', 'expectedEndDate']).optional().default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

// Task schemas
export const createTaskSchema = z.object({
  projectId: z.string().min(1, 'Project ID is required'),
  title: z.string().min(1, 'Task title is required').max(300),
  description: z.string().optional(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE', 'BLOCKED']).optional().default('TODO'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).optional().default('MEDIUM'),
  assigneeId: z.string().optional(),
  dueDate: z.string().optional(),
});

// Employee schemas
export const createEmployeeSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  role: z.enum([
    'PROJECT_MANAGER',
    'SITE_ENGINEER',
    'FOREMAN',
    'SKILLED_WORKER',
    'GENERAL_LABOUR',
    'SAFETY_OFFICER',
    'QUANTITY_SURVEYOR',
    'ARCHITECT',
  ]),
  employmentType: z.enum(['FULL_TIME', 'PART_TIME', 'CONTRACT', 'DAILY_LABOUR']),
  dailyRate: z.number().positive().optional(),
  monthlyRate: z.number().positive().optional(),
  skills: z.array(z.string()).optional().default([]),
  joinedAt: z.string().min(1, 'Join date is required'),
});

// Expense schemas
export const createExpenseSchema = z.object({
  projectId: z.string().min(1, 'Project ID is required'),
  title: z.string().min(1, 'Expense title is required'),
  description: z.string().optional(),
  category: z.enum([
    'LABOUR',
    'MATERIALS',
    'EQUIPMENT',
    'SUBCONTRACTOR',
    'PERMITS',
    'UTILITIES',
    'TRANSPORTATION',
    'MISCELLANEOUS',
  ]),
  amount: z.number().positive('Amount must be positive'),
  date: z.string().min(1, 'Date is required'),
  vendor: z.string().optional(),
  invoiceNumber: z.string().optional(),
});

// Material schemas
export const createMaterialSchema = z.object({
  projectId: z.string().min(1, 'Project ID is required'),
  name: z.string().min(1, 'Material name is required'),
  description: z.string().optional(),
  category: z.enum([
    'CONCRETE',
    'STEEL',
    'TIMBER',
    'BRICKS',
    'ELECTRICAL',
    'PLUMBING',
    'FINISHING',
    'EQUIPMENT',
    'SAFETY',
    'OTHER',
  ]),
  unit: z.enum(['KG', 'TON', 'M3', 'M2', 'LM', 'PIECE', 'LITRE', 'BAG', 'ROLL', 'BOX']),
  quantityOrdered: z.number().positive(),
  unitCost: z.number().positive(),
  supplier: z.string().optional(),
  deliveryDate: z.string().optional(),
});

// Pagination schema
export const paginationSchema = z.object({
  page: z.coerce.number().positive().optional().default(1),
  limit: z.coerce.number().positive().max(100).optional().default(20),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

// Type exports from schemas
export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
export type ListProjectsInput = z.infer<typeof listProjectsSchema>;
export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type CreateEmployeeInput = z.infer<typeof createEmployeeSchema>;
export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;
export type CreateMaterialInput = z.infer<typeof createMaterialSchema>;
export type PaginationInput = z.infer<typeof paginationSchema>;
