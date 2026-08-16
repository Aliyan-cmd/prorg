export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE' | 'BLOCKED';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export interface Task {
    id: string;
    projectId: string;
    title: string;
    description?: string;
    status: TaskStatus;
    priority: TaskPriority;
    assigneeId?: string;
    assignee?: {
        id: string;
        firstName: string;
        lastName: string;
    };
    dueDate?: string;
    completedAt?: string;
    createdAt: string;
    updatedAt: string;
}
export interface CreateTaskDto {
    projectId: string;
    title: string;
    description?: string;
    status?: TaskStatus;
    priority?: TaskPriority;
    assigneeId?: string;
    dueDate?: string;
}
export interface UpdateTaskDto extends Partial<CreateTaskDto> {
    completedAt?: string;
}
//# sourceMappingURL=task.d.ts.map