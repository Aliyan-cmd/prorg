import { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';
import { mockTasks } from '../lib/mockStore.js';
import { NotFoundError } from '../middleware/errorHandler.js';

/**
 * GET /api/v1/tasks?projectId=xxx
 * Get tasks, optionally filtered by project
 */
export async function getTasks(req: Request, res: Response): Promise<void> {
  const { projectId, status, priority, page = 1, limit = 20 } = req.query;

  const skip = (Number(page) - 1) * Number(limit);
  const where: Record<string, unknown> = {};

  if (projectId) where.projectId = String(projectId);
  if (status) where.status = String(status);
  if (priority) where.priority = String(priority);

  try {
    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: [{ priority: 'desc' }, { dueDate: 'asc' }],
        include: {
          project: { select: { id: true, name: true } },
          assignee: { select: { id: true, firstName: true, lastName: true } },
        },
      }),
      prisma.task.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        data: tasks,
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit)),
      },
    });
  } catch {
    let list = mockTasks;
    if (projectId) list = list.filter((t) => t.projectId === projectId);
    if (status) list = list.filter((t) => t.status === status);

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
 * POST /api/v1/tasks
 * Create a new task
 */
export async function createTask(req: Request, res: Response): Promise<void> {
  const { projectId, title, description, status, priority, assigneeId, dueDate } =
    req.body;

  try {
    const project = await prisma.project.findUnique({ where: { id: String(projectId) } });
    if (!project) throw new NotFoundError('Project');

    const task = await prisma.task.create({
      data: {
        projectId: String(projectId),
        title,
        description,
        status: status || 'TODO',
        priority: priority || 'MEDIUM',
        assigneeId,
        dueDate: dueDate ? new Date(dueDate) : undefined,
      },
      include: {
        project: { select: { id: true, name: true } },
        assignee: { select: { id: true, firstName: true, lastName: true } },
      },
    });

    res.status(201).json({ success: true, data: task, message: 'Task created successfully' });
  } catch (err: any) {
    if (err instanceof NotFoundError) throw err;

    const newTask = {
      id: `tsk_${Date.now()}`,
      projectId: String(projectId),
      project: { id: String(projectId), name: 'Demo Project' },
      title,
      description,
      status: status || 'TODO',
      priority: priority || 'MEDIUM',
      assigneeId,
      assignee: { id: assigneeId || 'usr_engineer_1', firstName: 'Jordan', lastName: 'Blake', name: 'Jordan Blake' },
      dueDate: dueDate || new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    mockTasks.unshift(newTask);
    res.status(201).json({ success: true, data: newTask, message: 'Task created successfully' });
  }
}

/**
 * PATCH /api/v1/tasks/:id
 * Update a task
 */
export async function updateTask(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  const updates = req.body;

  try {
    const existing = await prisma.task.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError('Task');

    const completedAt =
      updates.status === 'DONE' && existing.status !== 'DONE'
        ? new Date()
        : updates.status !== 'DONE' && existing.status === 'DONE'
          ? null
          : undefined;

    const task = await prisma.task.update({
      where: { id },
      data: {
        ...updates,
        dueDate: updates.dueDate ? new Date(updates.dueDate) : undefined,
        completedAt,
      },
      include: {
        project: { select: { id: true, name: true } },
        assignee: { select: { id: true, firstName: true, lastName: true } },
      },
    });

    res.json({ success: true, data: task });
  } catch (err: any) {
    if (err instanceof NotFoundError) throw err;

    const idx = mockTasks.findIndex((t) => t.id === id);
    if (idx !== -1) {
      mockTasks[idx] = { ...mockTasks[idx], ...updates, updatedAt: new Date().toISOString() };
      res.json({ success: true, data: mockTasks[idx] });
      return;
    }
    throw new NotFoundError('Task');
  }
}

/**
 * DELETE /api/v1/tasks/:id
 * Delete a task
 */
export async function deleteTask(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);

  try {
    const existing = await prisma.task.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError('Task');

    await prisma.task.delete({ where: { id } });
    res.json({ success: true, data: null, message: 'Task deleted' });
  } catch (err: any) {
    if (err instanceof NotFoundError) throw err;

    const idx = mockTasks.findIndex((t) => t.id === id);
    if (idx !== -1) {
      mockTasks.splice(idx, 1);
      res.json({ success: true, data: null, message: 'Task deleted' });
      return;
    }
    throw new NotFoundError('Task');
  }
}
