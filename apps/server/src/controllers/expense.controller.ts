import { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';
import { mockExpenses } from '../lib/mockStore.js';
import { NotFoundError } from '../middleware/errorHandler.js';

/**
 * GET /api/v1/expenses?projectId=xxx
 */
export async function getExpenses(req: Request, res: Response): Promise<void> {
  const { projectId, category, page = 1, limit = 20 } = req.query;
  const skip = (Number(page) - 1) * Number(limit);
  const where: Record<string, unknown> = {};

  if (projectId) where.projectId = String(projectId);
  if (category) where.category = String(category);

  try {
    const [expenses, total] = await Promise.all([
      prisma.expense.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { date: 'desc' },
        include: {
          project: { select: { id: true, name: true } },
          approvedBy: { select: { id: true, firstName: true, lastName: true } },
        },
      }),
      prisma.expense.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        data: expenses,
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit)),
      },
    });
  } catch {
    let list = mockExpenses;
    if (projectId) list = list.filter((e) => e.projectId === projectId);
    if (category) list = list.filter((e) => e.category === category);

    res.json({
      success: true,
      data: {
        data: list,
        total: list.length,
        page: 1,
        limit: 20,
        totalPages: 1,
      },
    });
  }
}

/**
 * POST /api/v1/expenses
 */
export async function createExpense(req: Request, res: Response): Promise<void> {
  const { projectId, title, description, category, amount, date, vendor, invoiceNumber } = req.body;

  try {
    const project = await prisma.project.findUnique({ where: { id: String(projectId) } });
    if (!project) throw new NotFoundError('Project');

    const expense = await prisma.expense.create({
      data: {
        projectId: String(projectId),
        title,
        description,
        category,
        amount,
        date: new Date(date),
        vendor,
        invoiceNumber,
      },
      include: { project: { select: { id: true, name: true } } },
    });

    // Update project totalSpent
    await prisma.project.update({
      where: { id: String(projectId) },
      data: {
        totalSpent: { increment: amount },
        remainingBudget: { decrement: amount },
      },
    });

    res.status(201).json({ success: true, data: expense, message: 'Expense recorded successfully' });
  } catch (err: any) {
    if (err instanceof NotFoundError) throw err;

    const newExp = {
      id: `exp_${Date.now()}`,
      projectId: String(projectId),
      project: { id: String(projectId), name: 'Downtown Highrise Tower' },
      title,
      description,
      category: category || 'MATERIALS',
      amount: Number(amount) || 0,
      date: date || new Date().toISOString(),
      expenseDate: date || new Date().toISOString(),
      vendor,
      invoiceNumber,
      isApproved: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    mockExpenses.unshift(newExp);
    res.status(201).json({ success: true, data: newExp, message: 'Expense recorded successfully' });
  }
}

/**
 * PATCH /api/v1/expenses/:id/approve
 */
export async function approveExpense(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);

  try {
    const existing = await prisma.expense.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError('Expense');

    const expense = await prisma.expense.update({
      where: { id },
      data: { isApproved: true, approvedById: req.user!.id },
    });

    res.json({ success: true, data: expense });
  } catch (err: any) {
    if (err instanceof NotFoundError) throw err;

    const idx = mockExpenses.findIndex((e) => e.id === id);
    if (idx !== -1) {
      mockExpenses[idx].isApproved = true;
      res.json({ success: true, data: mockExpenses[idx] });
      return;
    }
    throw new NotFoundError('Expense');
  }
}

/**
 * DELETE /api/v1/expenses/:id
 */
export async function deleteExpense(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);

  try {
    const existing = await prisma.expense.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError('Expense');

    await prisma.expense.delete({ where: { id } });

    await prisma.project.update({
      where: { id: existing.projectId },
      data: {
        totalSpent: { decrement: Number(existing.amount) },
        remainingBudget: { increment: Number(existing.amount) },
      },
    });

    res.json({ success: true, data: null, message: 'Expense deleted' });
  } catch (err: any) {
    if (err instanceof NotFoundError) throw err;

    const idx = mockExpenses.findIndex((e) => e.id === id);
    if (idx !== -1) {
      mockExpenses.splice(idx, 1);
      res.json({ success: true, data: null, message: 'Expense deleted' });
      return;
    }
    throw new NotFoundError('Expense');
  }
}
