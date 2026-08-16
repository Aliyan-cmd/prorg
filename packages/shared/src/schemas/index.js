"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.paginationSchema = exports.createMaterialSchema = exports.createExpenseSchema = exports.createEmployeeSchema = exports.createTaskSchema = exports.updateProjectSchema = exports.createProjectSchema = exports.registerSchema = exports.loginSchema = void 0;
const zod_1 = require("zod");
// Auth schemas
exports.loginSchema = zod_1.z.object({
    email: zod_1.z.string().email('Invalid email address'),
    password: zod_1.z.string().min(6, 'Password must be at least 6 characters'),
});
exports.registerSchema = zod_1.z.object({
    email: zod_1.z.string().email('Invalid email address'),
    password: zod_1.z.string().min(8, 'Password must be at least 8 characters'),
    firstName: zod_1.z.string().min(1, 'First name is required'),
    lastName: zod_1.z.string().min(1, 'Last name is required'),
    role: zod_1.z.enum(['ADMIN', 'PROJECT_MANAGER', 'ENGINEER', 'VIEWER']).optional(),
});
// Project schemas
exports.createProjectSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, 'Project name is required').max(200),
    description: zod_1.z.string().optional(),
    client: zod_1.z.string().min(1, 'Client name is required'),
    location: zod_1.z.string().min(1, 'Location is required'),
    status: zod_1.z
        .enum(['PLANNING', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'CANCELLED'])
        .optional()
        .default('PLANNING'),
    startDate: zod_1.z.string().min(1, 'Start date is required'),
    expectedEndDate: zod_1.z.string().min(1, 'Expected end date is required'),
    budget: zod_1.z.number().positive('Budget must be a positive number'),
    projectManagerId: zod_1.z.string().min(1, 'Project manager is required'),
});
exports.updateProjectSchema = exports.createProjectSchema.partial().extend({
    actualEndDate: zod_1.z.string().optional(),
    progressPercentage: zod_1.z.number().min(0).max(100).optional(),
    totalSpent: zod_1.z.number().min(0).optional(),
});
// Task schemas
exports.createTaskSchema = zod_1.z.object({
    projectId: zod_1.z.string().min(1, 'Project ID is required'),
    title: zod_1.z.string().min(1, 'Task title is required').max(300),
    description: zod_1.z.string().optional(),
    status: zod_1.z.enum(['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE', 'BLOCKED']).optional().default('TODO'),
    priority: zod_1.z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).optional().default('MEDIUM'),
    assigneeId: zod_1.z.string().optional(),
    dueDate: zod_1.z.string().optional(),
});
// Employee schemas
exports.createEmployeeSchema = zod_1.z.object({
    firstName: zod_1.z.string().min(1, 'First name is required'),
    lastName: zod_1.z.string().min(1, 'Last name is required'),
    email: zod_1.z.string().email().optional(),
    phone: zod_1.z.string().optional(),
    role: zod_1.z.enum([
        'PROJECT_MANAGER',
        'SITE_ENGINEER',
        'FOREMAN',
        'SKILLED_WORKER',
        'GENERAL_LABOUR',
        'SAFETY_OFFICER',
        'QUANTITY_SURVEYOR',
        'ARCHITECT',
    ]),
    employmentType: zod_1.z.enum(['FULL_TIME', 'PART_TIME', 'CONTRACT', 'DAILY_LABOUR']),
    dailyRate: zod_1.z.number().positive().optional(),
    monthlyRate: zod_1.z.number().positive().optional(),
    skills: zod_1.z.array(zod_1.z.string()).optional().default([]),
    joinedAt: zod_1.z.string().min(1, 'Join date is required'),
});
// Expense schemas
exports.createExpenseSchema = zod_1.z.object({
    projectId: zod_1.z.string().min(1, 'Project ID is required'),
    title: zod_1.z.string().min(1, 'Expense title is required'),
    description: zod_1.z.string().optional(),
    category: zod_1.z.enum([
        'LABOUR',
        'MATERIALS',
        'EQUIPMENT',
        'SUBCONTRACTOR',
        'PERMITS',
        'UTILITIES',
        'TRANSPORTATION',
        'MISCELLANEOUS',
    ]),
    amount: zod_1.z.number().positive('Amount must be positive'),
    date: zod_1.z.string().min(1, 'Date is required'),
    vendor: zod_1.z.string().optional(),
    invoiceNumber: zod_1.z.string().optional(),
});
// Material schemas
exports.createMaterialSchema = zod_1.z.object({
    projectId: zod_1.z.string().min(1, 'Project ID is required'),
    name: zod_1.z.string().min(1, 'Material name is required'),
    description: zod_1.z.string().optional(),
    category: zod_1.z.enum([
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
    unit: zod_1.z.enum(['KG', 'TON', 'M3', 'M2', 'LM', 'PIECE', 'LITRE', 'BAG', 'ROLL', 'BOX']),
    quantityOrdered: zod_1.z.number().positive(),
    unitCost: zod_1.z.number().positive(),
    supplier: zod_1.z.string().optional(),
    deliveryDate: zod_1.z.string().optional(),
});
// Pagination schema
exports.paginationSchema = zod_1.z.object({
    page: zod_1.z.coerce.number().positive().optional().default(1),
    limit: zod_1.z.coerce.number().positive().max(100).optional().default(20),
    sortBy: zod_1.z.string().optional(),
    sortOrder: zod_1.z.enum(['asc', 'desc']).optional().default('desc'),
});
//# sourceMappingURL=index.js.map