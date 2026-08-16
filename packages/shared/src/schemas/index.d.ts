import { z } from 'zod';
export declare const loginSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email: string;
    password: string;
}, {
    email: string;
    password: string;
}>;
export declare const registerSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
    firstName: z.ZodString;
    lastName: z.ZodString;
    role: z.ZodOptional<z.ZodEnum<["ADMIN", "PROJECT_MANAGER", "ENGINEER", "VIEWER"]>>;
}, "strip", z.ZodTypeAny, {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role?: "VIEWER" | "ADMIN" | "PROJECT_MANAGER" | "ENGINEER" | undefined;
}, {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role?: "VIEWER" | "ADMIN" | "PROJECT_MANAGER" | "ENGINEER" | undefined;
}>;
export declare const createProjectSchema: z.ZodObject<{
    name: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    client: z.ZodString;
    location: z.ZodString;
    status: z.ZodDefault<z.ZodOptional<z.ZodEnum<["PLANNING", "IN_PROGRESS", "ON_HOLD", "COMPLETED", "CANCELLED"]>>>;
    startDate: z.ZodString;
    expectedEndDate: z.ZodString;
    budget: z.ZodNumber;
    projectManagerId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    name: string;
    client: string;
    location: string;
    status: "PLANNING" | "IN_PROGRESS" | "ON_HOLD" | "COMPLETED" | "CANCELLED";
    startDate: string;
    expectedEndDate: string;
    budget: number;
    projectManagerId: string;
    description?: string | undefined;
}, {
    name: string;
    client: string;
    location: string;
    startDate: string;
    expectedEndDate: string;
    budget: number;
    projectManagerId: string;
    description?: string | undefined;
    status?: "PLANNING" | "IN_PROGRESS" | "ON_HOLD" | "COMPLETED" | "CANCELLED" | undefined;
}>;
export declare const updateProjectSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    client: z.ZodOptional<z.ZodString>;
    location: z.ZodOptional<z.ZodString>;
    status: z.ZodOptional<z.ZodDefault<z.ZodOptional<z.ZodEnum<["PLANNING", "IN_PROGRESS", "ON_HOLD", "COMPLETED", "CANCELLED"]>>>>;
    startDate: z.ZodOptional<z.ZodString>;
    expectedEndDate: z.ZodOptional<z.ZodString>;
    budget: z.ZodOptional<z.ZodNumber>;
    projectManagerId: z.ZodOptional<z.ZodString>;
} & {
    actualEndDate: z.ZodOptional<z.ZodString>;
    progressPercentage: z.ZodOptional<z.ZodNumber>;
    totalSpent: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    name?: string | undefined;
    description?: string | undefined;
    client?: string | undefined;
    location?: string | undefined;
    status?: "PLANNING" | "IN_PROGRESS" | "ON_HOLD" | "COMPLETED" | "CANCELLED" | undefined;
    startDate?: string | undefined;
    expectedEndDate?: string | undefined;
    budget?: number | undefined;
    projectManagerId?: string | undefined;
    actualEndDate?: string | undefined;
    progressPercentage?: number | undefined;
    totalSpent?: number | undefined;
}, {
    name?: string | undefined;
    description?: string | undefined;
    client?: string | undefined;
    location?: string | undefined;
    status?: "PLANNING" | "IN_PROGRESS" | "ON_HOLD" | "COMPLETED" | "CANCELLED" | undefined;
    startDate?: string | undefined;
    expectedEndDate?: string | undefined;
    budget?: number | undefined;
    projectManagerId?: string | undefined;
    actualEndDate?: string | undefined;
    progressPercentage?: number | undefined;
    totalSpent?: number | undefined;
}>;
export declare const createTaskSchema: z.ZodObject<{
    projectId: z.ZodString;
    title: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    status: z.ZodDefault<z.ZodOptional<z.ZodEnum<["TODO", "IN_PROGRESS", "REVIEW", "DONE", "BLOCKED"]>>>;
    priority: z.ZodDefault<z.ZodOptional<z.ZodEnum<["LOW", "MEDIUM", "HIGH", "CRITICAL"]>>>;
    assigneeId: z.ZodOptional<z.ZodString>;
    dueDate: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    status: "IN_PROGRESS" | "TODO" | "REVIEW" | "DONE" | "BLOCKED";
    projectId: string;
    title: string;
    priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
    description?: string | undefined;
    assigneeId?: string | undefined;
    dueDate?: string | undefined;
}, {
    projectId: string;
    title: string;
    description?: string | undefined;
    status?: "IN_PROGRESS" | "TODO" | "REVIEW" | "DONE" | "BLOCKED" | undefined;
    priority?: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | undefined;
    assigneeId?: string | undefined;
    dueDate?: string | undefined;
}>;
export declare const createEmployeeSchema: z.ZodObject<{
    firstName: z.ZodString;
    lastName: z.ZodString;
    email: z.ZodOptional<z.ZodString>;
    phone: z.ZodOptional<z.ZodString>;
    role: z.ZodEnum<["PROJECT_MANAGER", "SITE_ENGINEER", "FOREMAN", "SKILLED_WORKER", "GENERAL_LABOUR", "SAFETY_OFFICER", "QUANTITY_SURVEYOR", "ARCHITECT"]>;
    employmentType: z.ZodEnum<["FULL_TIME", "PART_TIME", "CONTRACT", "DAILY_LABOUR"]>;
    dailyRate: z.ZodOptional<z.ZodNumber>;
    monthlyRate: z.ZodOptional<z.ZodNumber>;
    skills: z.ZodDefault<z.ZodOptional<z.ZodArray<z.ZodString, "many">>>;
    joinedAt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    role: "PROJECT_MANAGER" | "SITE_ENGINEER" | "FOREMAN" | "SKILLED_WORKER" | "GENERAL_LABOUR" | "SAFETY_OFFICER" | "QUANTITY_SURVEYOR" | "ARCHITECT";
    firstName: string;
    lastName: string;
    employmentType: "FULL_TIME" | "PART_TIME" | "CONTRACT" | "DAILY_LABOUR";
    skills: string[];
    joinedAt: string;
    email?: string | undefined;
    phone?: string | undefined;
    dailyRate?: number | undefined;
    monthlyRate?: number | undefined;
}, {
    role: "PROJECT_MANAGER" | "SITE_ENGINEER" | "FOREMAN" | "SKILLED_WORKER" | "GENERAL_LABOUR" | "SAFETY_OFFICER" | "QUANTITY_SURVEYOR" | "ARCHITECT";
    firstName: string;
    lastName: string;
    employmentType: "FULL_TIME" | "PART_TIME" | "CONTRACT" | "DAILY_LABOUR";
    joinedAt: string;
    email?: string | undefined;
    phone?: string | undefined;
    dailyRate?: number | undefined;
    monthlyRate?: number | undefined;
    skills?: string[] | undefined;
}>;
export declare const createExpenseSchema: z.ZodObject<{
    projectId: z.ZodString;
    title: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    category: z.ZodEnum<["LABOUR", "MATERIALS", "EQUIPMENT", "SUBCONTRACTOR", "PERMITS", "UTILITIES", "TRANSPORTATION", "MISCELLANEOUS"]>;
    amount: z.ZodNumber;
    date: z.ZodString;
    vendor: z.ZodOptional<z.ZodString>;
    invoiceNumber: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    projectId: string;
    title: string;
    date: string;
    category: "EQUIPMENT" | "LABOUR" | "MATERIALS" | "SUBCONTRACTOR" | "PERMITS" | "UTILITIES" | "TRANSPORTATION" | "MISCELLANEOUS";
    amount: number;
    description?: string | undefined;
    vendor?: string | undefined;
    invoiceNumber?: string | undefined;
}, {
    projectId: string;
    title: string;
    date: string;
    category: "EQUIPMENT" | "LABOUR" | "MATERIALS" | "SUBCONTRACTOR" | "PERMITS" | "UTILITIES" | "TRANSPORTATION" | "MISCELLANEOUS";
    amount: number;
    description?: string | undefined;
    vendor?: string | undefined;
    invoiceNumber?: string | undefined;
}>;
export declare const createMaterialSchema: z.ZodObject<{
    projectId: z.ZodString;
    name: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    category: z.ZodEnum<["CONCRETE", "STEEL", "TIMBER", "BRICKS", "ELECTRICAL", "PLUMBING", "FINISHING", "EQUIPMENT", "SAFETY", "OTHER"]>;
    unit: z.ZodEnum<["KG", "TON", "M3", "M2", "LM", "PIECE", "LITRE", "BAG", "ROLL", "BOX"]>;
    quantityOrdered: z.ZodNumber;
    unitCost: z.ZodNumber;
    supplier: z.ZodOptional<z.ZodString>;
    deliveryDate: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    name: string;
    projectId: string;
    category: "CONCRETE" | "STEEL" | "TIMBER" | "BRICKS" | "ELECTRICAL" | "PLUMBING" | "FINISHING" | "EQUIPMENT" | "SAFETY" | "OTHER";
    unit: "KG" | "TON" | "M3" | "M2" | "LM" | "PIECE" | "LITRE" | "BAG" | "ROLL" | "BOX";
    quantityOrdered: number;
    unitCost: number;
    description?: string | undefined;
    supplier?: string | undefined;
    deliveryDate?: string | undefined;
}, {
    name: string;
    projectId: string;
    category: "CONCRETE" | "STEEL" | "TIMBER" | "BRICKS" | "ELECTRICAL" | "PLUMBING" | "FINISHING" | "EQUIPMENT" | "SAFETY" | "OTHER";
    unit: "KG" | "TON" | "M3" | "M2" | "LM" | "PIECE" | "LITRE" | "BAG" | "ROLL" | "BOX";
    quantityOrdered: number;
    unitCost: number;
    description?: string | undefined;
    supplier?: string | undefined;
    deliveryDate?: string | undefined;
}>;
export declare const paginationSchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
    limit: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
    sortBy: z.ZodOptional<z.ZodString>;
    sortOrder: z.ZodDefault<z.ZodOptional<z.ZodEnum<["asc", "desc"]>>>;
}, "strip", z.ZodTypeAny, {
    page: number;
    limit: number;
    sortOrder: "asc" | "desc";
    sortBy?: string | undefined;
}, {
    page?: number | undefined;
    limit?: number | undefined;
    sortBy?: string | undefined;
    sortOrder?: "asc" | "desc" | undefined;
}>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type CreateEmployeeInput = z.infer<typeof createEmployeeSchema>;
export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;
export type CreateMaterialInput = z.infer<typeof createMaterialSchema>;
export type PaginationInput = z.infer<typeof paginationSchema>;
//# sourceMappingURL=index.d.ts.map