import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config/index.js';
import { UnauthorizedError, ForbiddenError } from './errorHandler.js';
import { prisma } from '../lib/prisma.js';
import { mockUsers, mockRegisteredUsers } from '../lib/mockStore.js';
import type { UserRole } from '@prorg/shared';

// Extend Express Request to include authenticated user
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        firstName: string;
        lastName: string;
        phone?: string;
        role: UserRole;
      };
    }
  }
}

interface JwtPayload {
  userId: string;
  email: string;
  role: string;
  iat: number;
  exp: number;
}

/**
 * Authenticate JWT token and attach user to request.
 * Falls back to in-memory mockStore when the database is offline.
 */
export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new UnauthorizedError('No authentication token provided');
  }

  const token = authHeader.substring(7);

  let payload: JwtPayload;
  try {
    payload = jwt.verify(token, config.jwt.secret) as JwtPayload;
  } catch {
    throw new UnauthorizedError('Invalid or expired token');
  }

  // ── Try database first ────────────────────────────────────────────────────
  let user: { id: string; email: string; firstName: string; lastName: string; phone?: string; role: string; isActive: boolean } | null = null;

  try {
    user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
      },
    }) as any;
  } catch {
    // Database offline — fall through to mockStore
  }

  // ── Fall back to mockStore ────────────────────────────────────────────────
  if (!user) {
    const allMock = [...mockUsers, ...mockRegisteredUsers];
    const mockUser = allMock.find(
      (u) => u.id === payload.userId || u.email === payload.email
    );
    if (mockUser) {
      user = {
        id: mockUser.id,
        email: mockUser.email,
        firstName: mockUser.firstName,
        lastName: mockUser.lastName,
        role: mockUser.role,
        isActive: mockUser.isActive,
      };
    }
  }

  if (!user || !user.isActive) {
    throw new UnauthorizedError('User account not found or inactive');
  }

  req.user = user as {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: UserRole;
  };

  next();
}

/**
 * Require specific roles — use after authenticate middleware.
 * Pass multiple roles to allow any of them.
 */
export function requireRole(...roles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw new UnauthorizedError();
    }
    if (!roles.includes(req.user.role)) {
      throw new ForbiddenError(
        `This action requires one of these roles: ${roles.join(', ')}`
      );
    }
    next();
  };
}

/**
 * Shorthand guard — admin only
 */
export const requireAdmin = requireRole('ADMIN');

/**
 * Shorthand guard — admin or project manager
 */
export const requireManager = requireRole('ADMIN', 'PROJECT_MANAGER');
