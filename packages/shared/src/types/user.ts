// User types — all system roles
export type UserRole =
  | 'ADMIN'
  | 'PROJECT_MANAGER'
  | 'SITE_ENGINEER'
  | 'ACCOUNTANT'
  | 'EMPLOYEE'
  | 'ENGINEER'   // legacy alias kept for backward compat
  | 'VIEWER';

/** Human-readable label map for UI display */
export const USER_ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: 'Admin',
  PROJECT_MANAGER: 'Project Manager',
  SITE_ENGINEER: 'Site Engineer',
  ACCOUNTANT: 'Accountant',
  EMPLOYEE: 'Employee',
  ENGINEER: 'Engineer',
  VIEWER: 'Viewer',
};

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  name?: string;
  phone?: string;
  role: UserRole;
  avatarUrl?: string;
  isActive?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  name?: string;
  phone?: string;
  role: UserRole;
  avatarUrl?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}
