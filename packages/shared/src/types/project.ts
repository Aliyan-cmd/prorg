// Project types
export type ProjectStatus =
  | 'PLANNING'
  | 'IN_PROGRESS'
  | 'ON_HOLD'
  | 'COMPLETED'
  | 'CANCELLED';

export interface Project {
  id: string;
  code?: string;
  name: string;
  description?: string;
  client: string;
  location: string;
  status: ProjectStatus;
  startDate: string;
  expectedEndDate: string;
  endDate?: string;
  actualEndDate?: string;
  budget: number;
  totalSpent: number;
  remainingBudget: number;
  progressPercentage: number;
  completionPercentage?: number;
  projectManagerId: string;
  projectManager?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  tasks?: any[];
  expenses?: any[];
  employees?: any[];
  progressLogs?: any[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateProjectDto {
  name: string;
  description?: string;
  client: string;
  location: string;
  status?: ProjectStatus;
  startDate: string;
  expectedEndDate: string;
  budget: number;
  projectManagerId: string;
}

export interface UpdateProjectDto extends Partial<CreateProjectDto> {
  actualEndDate?: string;
  progressPercentage?: number;
  totalSpent?: number;
}

export interface ProjectSummary {
  id: string;
  name: string;
  client: string;
  location: string;
  status: ProjectStatus;
  progressPercentage: number;
  budget: number;
  totalSpent: number;
  startDate: string;
  expectedEndDate: string;
}
