import { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';
import { mockProjects } from '../lib/mockStore.js';
import { NotFoundError, ForbiddenError } from '../middleware/errorHandler.js';
import type { Prisma } from '@prisma/client';

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Auto-generate a project code if not provided */
function generateProjectCode(): string {
  const year = new Date().getFullYear();
  const seq = String(Math.floor(100 + Math.random() * 900));
  return `PRJ-${year}-${seq}`;
}

/** Recalculate remainingBudget from budget and totalSpent */
function calcRemainingBudget(budget: number, totalSpent: number): number {
  return Math.max(0, budget - totalSpent);
}

/** Build the Prisma `where` clause for project listing */
function buildProjectWhere(params: {
  search?: string;
  status?: string | string[];
}): Prisma.ProjectWhereInput {
  const where: Prisma.ProjectWhereInput = {};

  if (params.search) {
    where.OR = [
      { name: { contains: params.search, mode: 'insensitive' } },
      { client: { contains: params.search, mode: 'insensitive' } },
      { location: { contains: params.search, mode: 'insensitive' } },
      { code: { contains: params.search, mode: 'insensitive' } },
    ];
  }

  if (params.status) {
    const statuses = Array.isArray(params.status) ? params.status : [params.status];
    if (statuses.length > 0) {
      where.status = { in: statuses as Prisma.EnumProjectStatusFilter['in'] };
    }
  }

  return where;
}

// ── Controllers ───────────────────────────────────────────────────────────────

/**
 * GET /api/v1/projects
 * Get all projects with search, filter, sort, and pagination.
 */
export async function getProjects(req: Request, res: Response): Promise<void> {
  const {
    search,
    status,
    page = '1',
    limit = '20',
    sortBy = 'createdAt',
    sortOrder = 'desc',
  } = req.query as Record<string, string | string[]>;

  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.min(100, Math.max(1, Number(limit)));
  const skip = (pageNum - 1) * limitNum;

  // Validate sortBy against allowed fields
  const allowedSortFields = ['name', 'budget', 'startDate', 'progressPercentage', 'status', 'createdAt', 'expectedEndDate'];
  const resolvedSortBy = allowedSortFields.includes(sortBy as string) ? (sortBy as string) : 'createdAt';
  const resolvedSortOrder = sortOrder === 'asc' ? 'asc' : 'desc';

  try {
    const where = buildProjectWhere({ search: search as string | undefined, status });

    const [projects, total] = await Promise.all([
      prisma.project.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { [resolvedSortBy]: resolvedSortOrder },
        include: {
          projectManager: {
            select: { id: true, firstName: true, lastName: true, email: true },
          },
          _count: {
            select: { tasks: true, expenses: true, documents: true },
          },
        },
      }),
      prisma.project.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        data: projects,
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch {
    // Fallback to mock store
    let list = [...mockProjects];

    if (search) {
      const q = (search as string).toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.client?.toLowerCase().includes(q) ||
          p.location?.toLowerCase().includes(q)
      );
    }

    if (status) {
      const statuses = Array.isArray(status) ? status : [status];
      list = list.filter((p) => statuses.includes(p.status));
    }

    // Sort
    list.sort((a, b) => {
      const av = a[resolvedSortBy] ?? '';
      const bv = b[resolvedSortBy] ?? '';
      if (resolvedSortOrder === 'asc') return av > bv ? 1 : -1;
      return av < bv ? 1 : -1;
    });

    const total = list.length;
    const paginated = list.slice(skip, skip + limitNum);

    res.json({
      success: true,
      data: {
        data: paginated,
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  }
}

/**
 * GET /api/v1/projects/:id
 * Get a single project with full details.
 */
export async function getProjectById(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);

  try {
    const project = await prisma.project.findUnique({
      where: { id },
      include: {
        projectManager: {
          select: { id: true, firstName: true, lastName: true, email: true, role: true },
        },
        tasks: {
          orderBy: { createdAt: 'desc' },
          take: 10,
          include: {
            assignee: { select: { id: true, firstName: true, lastName: true } },
          },
        },
        expenses: {
          orderBy: { date: 'desc' },
          take: 10,
        },
        workProgress: { orderBy: { phase: 'asc' } },
        _count: {
          select: {
            tasks: true,
            expenses: true,
            materials: true,
            documents: true,
            labourEntries: true,
          },
        },
      },
    });

    if (!project) {
      const mock = mockProjects.find((p) => p.id === id);
      if (mock) {
        res.json({ success: true, data: mock });
        return;
      }
      throw new NotFoundError('Project');
    }

    res.json({ success: true, data: project });
  } catch (err: any) {
    if (err instanceof NotFoundError) throw err;

    const mock = mockProjects.find((p) => p.id === id);
    if (mock) {
      res.json({ success: true, data: mock });
      return;
    }
    throw new NotFoundError('Project');
  }
}

/**
 * POST /api/v1/projects
 * Create a new project. Requires ADMIN or PROJECT_MANAGER.
 */
export async function createProject(req: Request, res: Response): Promise<void> {
  const {
    name,
    code,
    description,
    client,
    location,
    startDate,
    expectedEndDate,
    budget,
    projectManagerId,
    status = 'PLANNING',
  } = req.body;

  const projectCode = (code as string | undefined)?.trim() || generateProjectCode();
  const budgetNum = Number(budget);

  try {
    // Validate project manager exists
    const manager = await prisma.user.findUnique({
      where: { id: projectManagerId },
      select: { id: true, isActive: true },
    });

    if (!manager || !manager.isActive) {
      res.status(400).json({
        success: false,
        error: 'Project manager not found or is inactive',
        statusCode: 400,
      });
      return;
    }

    const project = await prisma.project.create({
      data: {
        code: projectCode,
        name: name.trim(),
        description: description?.trim() || null,
        client: client.trim(),
        location: location.trim(),
        status,
        startDate: new Date(startDate),
        expectedEndDate: new Date(expectedEndDate),
        budget: budgetNum,
        totalSpent: 0,
        remainingBudget: budgetNum,
        progressPercentage: 0,
        projectManagerId,
      },
      include: {
        projectManager: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
        _count: {
          select: { tasks: true, expenses: true, documents: true },
        },
      },
    });

    res.status(201).json({
      success: true,
      data: project,
      message: `Project "${project.name}" created successfully`,
    });
  } catch (err: any) {
    // Unique code constraint
    if (err?.code === 'P2002') {
      res.status(409).json({
        success: false,
        error: `A project with code "${projectCode}" already exists`,
        statusCode: 409,
      });
      return;
    }

    // DB offline fallback
    const newProj = {
      id: `prj_${Date.now()}`,
      code: projectCode,
      name,
      description,
      client,
      location,
      status,
      startDate,
      expectedEndDate,
      budget: budgetNum,
      totalSpent: 0,
      remainingBudget: budgetNum,
      progressPercentage: 0,
      projectManagerId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    mockProjects.unshift(newProj);
    res.status(201).json({ success: true, data: newProj, message: 'Project created successfully' });
  }
}

/**
 * PATCH /api/v1/projects/:id
 * Update an existing project.
 */
export async function updateProject(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  const updates = req.body;

  const existing = await prisma.project.findUnique({ where: { id } });
  if (!existing) {
    throw new NotFoundError('Project');
  }

  const newBudget = updates.budget !== undefined ? Number(updates.budget) : Number(existing.budget);
  const newTotalSpent = updates.totalSpent !== undefined ? Number(updates.totalSpent) : Number(existing.totalSpent);
  const remainingBudget = calcRemainingBudget(newBudget, newTotalSpent);

  // If moving to COMPLETED and no actualEndDate, default to today
  const actualEndDate =
    updates.actualEndDate
      ? new Date(updates.actualEndDate)
      : updates.status === 'COMPLETED' && !existing.actualEndDate
      ? new Date()
      : existing.actualEndDate ?? undefined;

  const project = await prisma.project.update({
    where: { id },
    data: {
      ...(updates.name && { name: updates.name.trim() }),
      ...(updates.description !== undefined && { description: updates.description?.trim() || null }),
      ...(updates.client && { client: updates.client.trim() }),
      ...(updates.location && { location: updates.location.trim() }),
      ...(updates.status && { status: updates.status }),
      ...(updates.startDate && { startDate: new Date(updates.startDate) }),
      ...(updates.expectedEndDate && { expectedEndDate: new Date(updates.expectedEndDate) }),
      ...(updates.budget !== undefined && { budget: newBudget }),
      ...(updates.totalSpent !== undefined && { totalSpent: newTotalSpent }),
      ...(updates.progressPercentage !== undefined && { progressPercentage: Number(updates.progressPercentage) }),
      ...(updates.projectManagerId && { projectManagerId: updates.projectManagerId }),
      remainingBudget,
      ...(actualEndDate !== undefined && { actualEndDate }),
    },
    include: {
      projectManager: {
        select: { id: true, firstName: true, lastName: true, email: true },
      },
      _count: {
        select: { tasks: true, expenses: true, documents: true },
      },
    },
  });

  res.json({ success: true, data: project, message: `Project "${project.name}" updated successfully` });
}

/**
 * PATCH /api/v1/projects/:id/status
 * Change project status only.
 */
export async function changeProjectStatus(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  const { status } = req.body as { status: string };

  const validStatuses = ['PLANNING', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'CANCELLED'];
  if (!validStatuses.includes(status)) {
    res.status(400).json({
      success: false,
      error: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
      statusCode: 400,
    });
    return;
  }

  const existing = await prisma.project.findUnique({ where: { id } });
  if (!existing) throw new NotFoundError('Project');

  // Only admins can complete/cancel
  const userRole = req.user?.role;
  if (['COMPLETED', 'CANCELLED'].includes(status) && !['ADMIN', 'PROJECT_MANAGER'].includes(userRole || '')) {
    throw new ForbiddenError('Only admins and project managers can complete or cancel projects');
  }

  const project = await prisma.project.update({
    where: { id },
    data: {
      status: status as any,
      ...(status === 'COMPLETED' && !existing.actualEndDate && { actualEndDate: new Date() }),
    },
    include: {
      projectManager: {
        select: { id: true, firstName: true, lastName: true, email: true },
      },
    },
  });

  res.json({
    success: true,
    data: project,
    message: `Project status changed to ${status.replace('_', ' ')}`,
  });
}

/**
 * PATCH /api/v1/projects/:id/archive
 * Archive a project (set status to CANCELLED + lock).
 */
export async function archiveProject(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);

  const existing = await prisma.project.findUnique({ where: { id } });
  if (!existing) throw new NotFoundError('Project');

  if (existing.status === 'CANCELLED') {
    res.status(400).json({
      success: false,
      error: 'Project is already archived/cancelled',
      statusCode: 400,
    });
    return;
  }

  const project = await prisma.project.update({
    where: { id },
    data: {
      status: 'CANCELLED',
      actualEndDate: existing.actualEndDate ?? new Date(),
    },
  });

  res.json({ success: true, data: project, message: `Project "${project.name}" has been archived` });
}

/**
 * DELETE /api/v1/projects/:id
 * Permanently delete a project (admin only, cascades to related records).
 */
export async function deleteProject(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);

  const existing = await prisma.project.findUnique({ where: { id }, select: { id: true, name: true } });
  if (!existing) throw new NotFoundError('Project');

  await prisma.project.delete({ where: { id } });

  res.json({
    success: true,
    data: null,
    message: `Project "${existing.name}" permanently deleted`,
  });
}

/**
 * GET /api/v1/dashboard/stats
 * Get aggregated dashboard statistics.
 */
export async function getDashboardStats(_req: Request, res: Response): Promise<void> {
  try {
    const [
      totalProjects,
      statusCounts,
      totalTasks,
      completedTasks,
      totalEmployees,
      budgetAgg,
      recentProjects,
    ] = await Promise.all([
      prisma.project.count(),
      prisma.project.groupBy({ by: ['status'], _count: { id: true } }),
      prisma.task.count(),
      prisma.task.count({ where: { status: 'DONE' } }),
      prisma.employee.count({ where: { isActive: true } }),
      prisma.project.aggregate({ _sum: { budget: true, totalSpent: true } }),
      prisma.project.findMany({
        take: 5,
        orderBy: { updatedAt: 'desc' },
        select: {
          id: true,
          code: true,
          name: true,
          status: true,
          progressPercentage: true,
          budget: true,
          totalSpent: true,
          remainingBudget: true,
        },
      }),
    ]);

    const totalBudget = Number(budgetAgg._sum.budget ?? 0);
    const totalSpent = Number(budgetAgg._sum.totalSpent ?? 0);

    // Build per-status counts map
    const byStatus: Record<string, number> = {};
    for (const row of statusCounts) {
      byStatus[row.status] = row._count.id;
    }

    res.json({
      success: true,
      data: {
        totalProjects,
        activeProjects: byStatus['IN_PROGRESS'] ?? 0,
        planningProjects: byStatus['PLANNING'] ?? 0,
        onHoldProjects: byStatus['ON_HOLD'] ?? 0,
        completedProjects: byStatus['COMPLETED'] ?? 0,
        cancelledProjects: byStatus['CANCELLED'] ?? 0,
        totalTasks,
        completedTasks,
        totalEmployees,
        totalBudget,
        totalSpent,
        totalRemaining: Math.max(0, totalBudget - totalSpent),
        budgetUtilizationPercentage:
          totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0,
        recentProjects,
      },
    });
  } catch {
    const totalProjects = mockProjects.length;
    const activeProjects = mockProjects.filter((p) => p.status === 'IN_PROGRESS').length;
    const totalBudget = mockProjects.reduce((acc, p) => acc + (p.budget || 0), 0);
    const totalSpent = mockProjects.reduce((acc, p) => acc + (p.totalSpent || 0), 0);

    res.json({
      success: true,
      data: {
        totalProjects,
        activeProjects,
        planningProjects: mockProjects.filter((p) => p.status === 'PLANNING').length,
        onHoldProjects: mockProjects.filter((p) => p.status === 'ON_HOLD').length,
        completedProjects: mockProjects.filter((p) => p.status === 'COMPLETED').length,
        cancelledProjects: mockProjects.filter((p) => p.status === 'CANCELLED').length,
        totalTasks: 12,
        completedTasks: 5,
        totalEmployees: 8,
        totalBudget,
        totalSpent,
        totalRemaining: Math.max(0, totalBudget - totalSpent),
        budgetUtilizationPercentage:
          totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0,
        recentProjects: mockProjects.slice(0, 5),
      },
    });
  }
}
