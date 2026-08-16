import { apiClient } from '../lib/api';
import type { AuthResponse, LoginCredentials, AuthUser } from '@prorg/shared';

// ── Auth ──────────────────────────────────────────────────────────────────────

export const authApi = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const res = await apiClient.post('/auth/login', credentials);
    return res.data.data;
  },

  register: async (data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role?: string;
  }): Promise<AuthResponse> => {
    const res = await apiClient.post('/auth/register', data);
    return res.data.data;
  },

  getMe: async (): Promise<AuthUser> => {
    const res = await apiClient.get('/auth/me');
    return res.data.data;
  },

  updateProfile: async (data: {
    firstName?: string;
    lastName?: string;
    phone?: string;
    avatarUrl?: string;
  }): Promise<AuthUser> => {
    const res = await apiClient.patch('/auth/me', data);
    return res.data.data;
  },

  changePassword: async (data: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }): Promise<void> => {
    await apiClient.patch('/auth/me/password', data);
  },
};

// ── Project Params ────────────────────────────────────────────────────────────

export interface ProjectFiltersParams {
  search?: string;
  status?: string | string[];
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ── Projects ──────────────────────────────────────────────────────────────────

export const projectApi = {
  getAll: async (params?: ProjectFiltersParams): Promise<PaginatedResponse<any>> => {
    const res = await apiClient.get('/projects', { params });
    return res.data.data;
  },

  getById: async (id: string) => {
    const res = await apiClient.get(`/projects/${id}`);
    return res.data.data;
  },

  create: async (data: Record<string, unknown>) => {
    const res = await apiClient.post('/projects', data);
    return res.data.data;
  },

  update: async (id: string, data: Record<string, unknown>) => {
    const res = await apiClient.patch(`/projects/${id}`, data);
    return res.data.data;
  },

  changeStatus: async (id: string, status: string) => {
    const res = await apiClient.patch(`/projects/${id}/status`, { status });
    return res.data.data;
  },

  archive: async (id: string) => {
    const res = await apiClient.patch(`/projects/${id}/archive`);
    return res.data.data;
  },

  delete: async (id: string) => {
    await apiClient.delete(`/projects/${id}`);
  },
};

// ── Tasks ─────────────────────────────────────────────────────────────────────

export const taskApi = {
  getAll: async (params?: Record<string, unknown>) => {
    const res = await apiClient.get('/tasks', { params });
    return res.data.data;
  },

  create: async (data: Record<string, unknown>) => {
    const res = await apiClient.post('/tasks', data);
    return res.data.data;
  },

  update: async (id: string, data: Record<string, unknown>) => {
    const res = await apiClient.patch(`/tasks/${id}`, data);
    return res.data.data;
  },

  updateStatus: async (id: string, status: string) => {
    const res = await apiClient.patch(`/tasks/${id}`, { status });
    return res.data.data;
  },

  delete: async (id: string) => {
    await apiClient.delete(`/tasks/${id}`);
  },
};

// ── Employees ─────────────────────────────────────────────────────────────────

export const employeeApi = {
  getAll: async (params?: Record<string, unknown>) => {
    const res = await apiClient.get('/employees', { params });
    return res.data.data;
  },

  getById: async (id: string) => {
    const res = await apiClient.get(`/employees/${id}`);
    return res.data.data;
  },

  create: async (data: Record<string, unknown>) => {
    const res = await apiClient.post('/employees', data);
    return res.data.data;
  },

  update: async (id: string, data: Record<string, unknown>) => {
    const res = await apiClient.patch(`/employees/${id}`, data);
    return res.data.data;
  },
};

// ── Expenses ──────────────────────────────────────────────────────────────────

export const expenseApi = {
  getAll: async (params?: Record<string, unknown>) => {
    const res = await apiClient.get('/expenses', { params });
    return res.data.data;
  },

  create: async (data: Record<string, unknown>) => {
    const res = await apiClient.post('/expenses', data);
    return res.data.data;
  },

  approve: async (id: string) => {
    const res = await apiClient.patch(`/expenses/${id}/approve`);
    return res.data.data;
  },

  delete: async (id: string) => {
    await apiClient.delete(`/expenses/${id}`);
  },
};

// ── Users ─────────────────────────────────────────────────────────────────────

export interface UserOption {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
}

export const usersApi = {
  getAll: async (): Promise<UserOption[]> => {
    const res = await apiClient.get('/users');
    return res.data.data;
  },
};

// ── Dashboard ─────────────────────────────────────────────────────────────────

export const dashboardApi = {
  getStats: async () => {
    const res = await apiClient.get('/dashboard/stats');
    return res.data.data;
  },
};
