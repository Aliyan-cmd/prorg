import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma.js';
import {
  mockUsers,
  mockRegisteredUsers,
  DEMO_CREDENTIALS,
} from '../lib/mockStore.js';
import { config } from '../config/index.js';
import { ConflictError, UnauthorizedError, NotFoundError } from '../middleware/errorHandler.js';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function signToken(userId: string, email: string, role: string): string {
  return jwt.sign(
    { userId, email, role },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn } as jwt.SignOptions
  );
}

function safeUser(u: Record<string, any>) {
  return {
    id: u.id,
    email: u.email,
    firstName: u.firstName,
    lastName: u.lastName,
    name: `${u.firstName} ${u.lastName}`,
    phone: u.phone ?? undefined,
    role: u.role,
    avatarUrl: u.avatarUrl ?? undefined,
  };
}

function findMockUser(key: { id?: string; email?: string }) {
  const all = [...mockUsers, ...mockRegisteredUsers];
  if (key.id) return all.find((u) => u.id === key.id);
  if (key.email) return all.find((u) => u.email.toLowerCase() === key.email!.toLowerCase());
  return undefined;
}

// ─── POST /auth/login ─────────────────────────────────────────────────────────

/**
 * Authenticate user with email + password and return a JWT token.
 * Falls back to in-memory demo accounts when the database is offline.
 */
export async function login(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body;
  const targetEmail = (email || '').toLowerCase().trim();

  // 1. Try database
  let dbUser: any = null;
  try {
    dbUser = await prisma.user.findUnique({ where: { email: targetEmail } });
  } catch {
    // DB offline
  }

  if (dbUser) {
    if (!dbUser.isActive) throw new UnauthorizedError('Account is deactivated');

    const valid = await bcrypt.compare(password, dbUser.passwordHash);
    if (!valid) throw new UnauthorizedError('Invalid email or password');

    const token = signToken(dbUser.id, dbUser.email, dbUser.role);
    res.json({ success: true, data: { token, user: safeUser(dbUser) } });
    return;
  }

  // 2. Fall back to mockStore
  const mockUser = findMockUser({ email: targetEmail });
  if (!mockUser) throw new UnauthorizedError('Invalid email or password');
  if (!mockUser.isActive) throw new UnauthorizedError('Account is deactivated');

  // Verify password: try bcrypt hash first, then plain-text demo shortcut
  let valid = false;
  try {
    valid = await bcrypt.compare(password, mockUser.passwordHash);
  } catch {
    // Hash comparison failed
  }
  if (!valid) {
    const demoPass = DEMO_CREDENTIALS[targetEmail];
    valid = !!(demoPass && demoPass === password);
  }
  if (!valid) throw new UnauthorizedError('Invalid email or password');

  const token = signToken(mockUser.id, mockUser.email, mockUser.role);
  res.json({ success: true, data: { token, user: safeUser(mockUser) } });
}

// ─── POST /auth/register ──────────────────────────────────────────────────────

/**
 * Register a new user account.
 * Falls back to in-memory mockStore when the database is offline.
 */
export async function register(req: Request, res: Response): Promise<void> {
  const { email, password, firstName, lastName, role } = req.body;
  const normalEmail = email.toLowerCase().trim();

  // Check duplicates across DB + mock
  let existsInDb = false;
  try {
    const existing = await prisma.user.findUnique({ where: { email: normalEmail } });
    if (existing) existsInDb = true;
  } catch {
    // DB offline
  }

  if (existsInDb) throw new ConflictError('An account with this email already exists');

  const existsInMock = !!findMockUser({ email: normalEmail });
  if (existsInMock) throw new ConflictError('An account with this email already exists');

  const passwordHash = await bcrypt.hash(password, 12);

  // Try creating in DB
  try {
    const user = await prisma.user.create({
      data: {
        email: normalEmail,
        passwordHash,
        firstName,
        lastName,
        role: role || 'EMPLOYEE',
      },
      select: { id: true, email: true, firstName: true, lastName: true, role: true, createdAt: true },
    });

    const token = signToken(user.id, user.email, user.role);
    res.status(201).json({
      success: true,
      data: { token, user: safeUser({ ...user, phone: undefined }) },
      message: 'Account created successfully',
    });
    return;
  } catch {
    // DB offline — save to in-memory registered users
  }

  const newUser = {
    id: `usr_reg_${Date.now()}`,
    email: normalEmail,
    passwordHash,
    firstName,
    lastName,
    phone: undefined as string | undefined,
    role: role || 'EMPLOYEE',
    avatarUrl: undefined as string | undefined,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  mockRegisteredUsers.push(newUser);

  const token = signToken(newUser.id, newUser.email, newUser.role);
  res.status(201).json({
    success: true,
    data: { token, user: safeUser(newUser) },
    message: 'Account created successfully',
  });
}

// ─── GET /auth/me ─────────────────────────────────────────────────────────────

/**
 * Return the authenticated user's profile.
 */
export async function getMe(req: Request, res: Response): Promise<void> {
  let user: any = null;

  try {
    user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        role: true,
        avatarUrl: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  } catch {
    // DB offline
  }

  if (!user) {
    user = findMockUser({ id: req.user!.id }) ?? findMockUser({ email: req.user!.email });
  }

  if (!user) {
    // Synthesise from JWT payload as last resort
    user = {
      id: req.user!.id,
      email: req.user!.email,
      firstName: req.user!.firstName,
      lastName: req.user!.lastName,
      role: req.user!.role,
    };
  }

  if (!user.isActive && user.isActive !== undefined) {
    throw new UnauthorizedError('Account is deactivated');
  }

  res.json({ success: true, data: safeUser(user) });
}

// ─── PATCH /auth/me ───────────────────────────────────────────────────────────

/**
 * Update the authenticated user's profile (name, phone, avatarUrl).
 * Never exposes or modifies passwords.
 */
export async function updateProfile(req: Request, res: Response): Promise<void> {
  const { firstName, lastName, phone, avatarUrl } = req.body;

  // Build update object with only provided fields
  const updateData: Record<string, string | undefined> = {};
  if (firstName !== undefined) updateData.firstName = firstName;
  if (lastName !== undefined) updateData.lastName = lastName;
  if (phone !== undefined) updateData.phone = phone;
  if (avatarUrl !== undefined) updateData.avatarUrl = avatarUrl;

  let updatedUser: any = null;

  try {
    updatedUser = await prisma.user.update({
      where: { id: req.user!.id },
      data: updateData,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        role: true,
        avatarUrl: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  } catch {
    // DB offline — update in mockStore
  }

  if (!updatedUser) {
    const allMock = [...mockUsers, ...mockRegisteredUsers];
    const mockUser = allMock.find(
      (u) => u.id === req.user!.id || u.email === req.user!.email
    );
    if (!mockUser) throw new NotFoundError('User');

    // Mutate in place
    if (firstName !== undefined) mockUser.firstName = firstName;
    if (lastName !== undefined) mockUser.lastName = lastName;
    if (phone !== undefined) mockUser.phone = phone;
    if (avatarUrl !== undefined) mockUser.avatarUrl = avatarUrl;
    mockUser.updatedAt = new Date().toISOString();
    updatedUser = mockUser;
  }

  res.json({
    success: true,
    data: safeUser(updatedUser),
    message: 'Profile updated successfully',
  });
}

// ─── PATCH /auth/me/password ──────────────────────────────────────────────────

/**
 * Change the authenticated user's password.
 * Requires the current password to be provided and valid.
 */
export async function changePassword(req: Request, res: Response): Promise<void> {
  const { currentPassword, newPassword } = req.body;

  // Retrieve full user record (need passwordHash)
  let userRecord: any = null;

  try {
    userRecord = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: { id: true, email: true, passwordHash: true, isActive: true },
    });
  } catch {
    // DB offline
  }

  if (!userRecord) {
    userRecord = findMockUser({ id: req.user!.id }) ?? findMockUser({ email: req.user!.email });
  }

  if (!userRecord) throw new NotFoundError('User');

  // Verify current password
  let currentValid = false;
  try {
    currentValid = await bcrypt.compare(currentPassword, userRecord.passwordHash);
  } catch {
    // Hash comparison failed
  }

  // Also allow demo plain-text shortcut for mock accounts
  if (!currentValid) {
    const demo = DEMO_CREDENTIALS[userRecord.email.toLowerCase()];
    currentValid = !!(demo && demo === currentPassword);
  }

  if (!currentValid) {
    throw new UnauthorizedError('Current password is incorrect');
  }

  const newHash = await bcrypt.hash(newPassword, 12);

  // Update in DB
  try {
    await prisma.user.update({
      where: { id: userRecord.id },
      data: { passwordHash: newHash, updatedAt: new Date() },
    });
    res.json({ success: true, data: null, message: 'Password changed successfully' });
    return;
  } catch {
    // DB offline — update in mockStore
  }

  // Update mockStore entry
  const allMock = [...mockUsers, ...mockRegisteredUsers];
  const mockUser = allMock.find((u) => u.id === userRecord.id || u.email === userRecord.email);
  if (mockUser) {
    mockUser.passwordHash = newHash;
    // Remove the plain-text shortcut so new password is enforced via hash
    const email = mockUser.email.toLowerCase();
    if (DEMO_CREDENTIALS[email]) {
      delete DEMO_CREDENTIALS[email];
    }
  }

  res.json({ success: true, data: null, message: 'Password changed successfully' });
}
