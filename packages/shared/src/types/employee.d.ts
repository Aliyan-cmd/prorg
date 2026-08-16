export type EmployeeRole = 'PROJECT_MANAGER' | 'SITE_ENGINEER' | 'FOREMAN' | 'SKILLED_WORKER' | 'GENERAL_LABOUR' | 'SAFETY_OFFICER' | 'QUANTITY_SURVEYOR' | 'ARCHITECT';
export type EmploymentType = 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'DAILY_LABOUR';
export interface Employee {
    id: string;
    userId?: string;
    firstName: string;
    lastName: string;
    email?: string;
    phone?: string;
    role: EmployeeRole;
    employmentType: EmploymentType;
    dailyRate?: number;
    monthlyRate?: number;
    skills: string[];
    joinedAt: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}
export interface CreateEmployeeDto {
    firstName: string;
    lastName: string;
    email?: string;
    phone?: string;
    role: EmployeeRole;
    employmentType: EmploymentType;
    dailyRate?: number;
    monthlyRate?: number;
    skills?: string[];
    joinedAt: string;
}
export interface LabourEntry {
    id: string;
    projectId: string;
    employeeId: string;
    employee?: Pick<Employee, 'id' | 'firstName' | 'lastName' | 'role'>;
    date: string;
    hoursWorked: number;
    dailyRate: number;
    totalAmount: number;
    notes?: string;
    createdAt: string;
    updatedAt: string;
}
export interface CreateLabourEntryDto {
    projectId: string;
    employeeId: string;
    date: string;
    hoursWorked: number;
    dailyRate: number;
    notes?: string;
}
//# sourceMappingURL=employee.d.ts.map