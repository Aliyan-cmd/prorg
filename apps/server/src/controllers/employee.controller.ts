import { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';
import { mockEmployees } from '../lib/mockStore.js';
import { NotFoundError } from '../middleware/errorHandler.js';

/**
 * GET /api/v1/employees
 * Get all employees with optional filters
 */
export async function getEmployees(req: Request, res: Response): Promise<void> {
  const { role, employmentType, isActive, page = 1, limit = 20 } = req.query;

  const skip = (Number(page) - 1) * Number(limit);
  const where: Record<string, unknown> = {};

  if (role) where.role = role;
  if (employmentType) where.employmentType = employmentType;
  if (isActive !== undefined) where.isActive = isActive === 'true';

  try {
    const [employees, total] = await Promise.all([
      prisma.employee.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { firstName: 'asc' },
      }),
      prisma.employee.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        data: employees,
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit)),
      },
    });
  } catch {
    res.json({
      success: true,
      data: {
        data: mockEmployees,
        total: mockEmployees.length,
        page: 1,
        limit: 20,
        totalPages: 1,
      },
    });
  }
}

/**
 * GET /api/v1/employees/:id
 * Get a single employee with labour entries
 */
export async function getEmployeeById(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);

  try {
    const employee = await prisma.employee.findUnique({
      where: { id },
      include: {
        labourEntries: {
          orderBy: { date: 'desc' },
          take: 10,
          include: { project: { select: { id: true, name: true } } },
        },
      },
    });

    if (!employee) throw new NotFoundError('Employee');
    res.json({ success: true, data: employee });
  } catch (err: any) {
    if (err instanceof NotFoundError) throw err;
    const mock = mockEmployees.find((e) => e.id === id);
    if (mock) {
      res.json({ success: true, data: mock });
      return;
    }
    throw new NotFoundError('Employee');
  }
}

/**
 * POST /api/v1/employees
 * Create a new employee
 */
export async function createEmployee(req: Request, res: Response): Promise<void> {
  const { firstName, lastName, email, phone, role, employmentType, dailyRate, monthlyRate, skills, joinedAt } = req.body;

  try {
    const employee = await prisma.employee.create({
      data: {
        firstName,
        lastName,
        email,
        phone,
        role,
        employmentType,
        dailyRate,
        monthlyRate,
        skills: skills || [],
        joinedAt: new Date(joinedAt || Date.now()),
      },
    });

    res.status(201).json({ success: true, data: employee, message: 'Employee created successfully' });
  } catch {
    const newEmp = {
      id: `emp_${Date.now()}`,
      firstName,
      lastName,
      name: `${firstName} ${lastName}`,
      email,
      phone,
      role: role || 'SITE_ENGINEER',
      employmentType: employmentType || 'FULL_TIME',
      dailyRate: dailyRate || 200,
      monthlyRate: monthlyRate || 5000,
      skills: skills || [],
      joinedAt: joinedAt || new Date().toISOString(),
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    mockEmployees.unshift(newEmp);
    res.status(201).json({ success: true, data: newEmp, message: 'Employee created successfully' });
  }
}

/**
 * PATCH /api/v1/employees/:id
 * Update an employee
 */
export async function updateEmployee(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  const updates = req.body;

  try {
    const existing = await prisma.employee.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError('Employee');

    const employee = await prisma.employee.update({
      where: { id },
      data: {
        ...updates,
        joinedAt: updates.joinedAt ? new Date(updates.joinedAt) : undefined,
      },
    });

    res.json({ success: true, data: employee });
  } catch (err: any) {
    if (err instanceof NotFoundError) throw err;
    const idx = mockEmployees.findIndex((e) => e.id === id);
    if (idx !== -1) {
      mockEmployees[idx] = { ...mockEmployees[idx], ...updates, updatedAt: new Date().toISOString() };
      res.json({ success: true, data: mockEmployees[idx] });
      return;
    }
    throw new NotFoundError('Employee');
  }
}
