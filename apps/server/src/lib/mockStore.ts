import bcrypt from 'bcryptjs';

// Pre-hashed passwords for demo logins
const ADMIN_HASH = bcrypt.hashSync('admin123', 10);
const MANAGER_HASH = bcrypt.hashSync('manager123', 10);
const ENGINEER_HASH = bcrypt.hashSync('engineer123', 10);
const SITE_HASH = bcrypt.hashSync('site123', 10);
const ACCT_HASH = bcrypt.hashSync('acct123', 10);

export const mockUsers: Array<{
  id: string;
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: string;
  avatarUrl?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}> = [
  {
    id: 'usr_admin_1',
    email: 'admin@prorg.com',
    passwordHash: ADMIN_HASH,
    firstName: 'Alex',
    lastName: 'Admin',
    phone: '+1 555-0100',
    role: 'ADMIN',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'usr_manager_1',
    email: 'manager@prorg.com',
    passwordHash: MANAGER_HASH,
    firstName: 'Morgan',
    lastName: 'Chen',
    phone: '+1 555-0101',
    role: 'PROJECT_MANAGER',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'usr_engineer_1',
    email: 'engineer@prorg.com',
    passwordHash: ENGINEER_HASH,
    firstName: 'Jordan',
    lastName: 'Blake',
    phone: '+1 555-0102',
    role: 'ENGINEER',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'usr_site_1',
    email: 'site@prorg.com',
    passwordHash: SITE_HASH,
    firstName: 'Sam',
    lastName: 'Rivera',
    phone: '+1 555-0103',
    role: 'SITE_ENGINEER',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'usr_accountant_1',
    email: 'accountant@prorg.com',
    passwordHash: ACCT_HASH,
    firstName: 'Taylor',
    lastName: 'Kim',
    phone: '+1 555-0104',
    role: 'ACCOUNTANT',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

/** In-memory registered users (accumulates registrations when DB is offline) */
export const mockRegisteredUsers: typeof mockUsers = [];

// ── Demo credential plain-text shortcuts (used when bcrypt hasn't been called yet) ──
export const DEMO_CREDENTIALS: Record<string, string> = {
  'admin@prorg.com': 'admin123',
  'manager@prorg.com': 'manager123',
  'engineer@prorg.com': 'engineer123',
  'site@prorg.com': 'site123',
  'accountant@prorg.com': 'acct123',
};

// ── Projects ──────────────────────────────────────────────────────────────────

export const mockProjects: Array<Record<string, any>> = [
  {
    id: 'prj_1',
    code: 'PRJ-2026-001',
    name: 'Downtown Highrise Tower',
    description: '45-story commercial skyscraper with basement parking and ground floor retail.',
    client: 'Metro Development Group',
    location: '100 Main Street, Financial District',
    status: 'IN_PROGRESS',
    startDate: '2026-01-15',
    expectedEndDate: '2027-12-31',
    endDate: '2027-12-31',
    budget: 15000000,
    totalSpent: 4250000,
    remainingBudget: 10750000,
    progressPercentage: 35,
    completionPercentage: 35,
    projectManagerId: 'usr_manager_1',
    projectManager: { id: 'usr_manager_1', firstName: 'Morgan', lastName: 'Chen', email: 'manager@prorg.com' },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prj_2',
    code: 'PRJ-2026-002',
    name: 'Suburban Villa Complex',
    description: 'Luxury residential gated community with 24 single-family villas.',
    client: 'Apex Residential Ltd',
    location: '45 Oak Ridge Boulevard',
    status: 'IN_PROGRESS',
    startDate: '2026-03-01',
    expectedEndDate: '2027-06-30',
    endDate: '2027-06-30',
    budget: 8500000,
    totalSpent: 1200000,
    remainingBudget: 7300000,
    progressPercentage: 20,
    completionPercentage: 20,
    projectManagerId: 'usr_manager_1',
    projectManager: { id: 'usr_manager_1', firstName: 'Morgan', lastName: 'Chen', email: 'manager@prorg.com' },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prj_3',
    code: 'PRJ-2026-003',
    name: 'Commercial Shopping Mall',
    description: 'Multi-level retail mall with food court and underground parking structure.',
    client: 'Global Retail Holdings',
    location: '88 Highway 9 Plaza',
    status: 'PLANNING',
    startDate: '2026-09-01',
    expectedEndDate: '2028-03-31',
    endDate: '2028-03-31',
    budget: 24000000,
    totalSpent: 450000,
    remainingBudget: 23550000,
    progressPercentage: 5,
    completionPercentage: 5,
    projectManagerId: 'usr_manager_1',
    projectManager: { id: 'usr_manager_1', firstName: 'Morgan', lastName: 'Chen', email: 'manager@prorg.com' },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

// ── Tasks ─────────────────────────────────────────────────────────────────────

export const mockTasks: Array<Record<string, any>> = [
  {
    id: 'tsk_1',
    projectId: 'prj_1',
    project: { id: 'prj_1', name: 'Downtown Highrise Tower', code: 'PRJ-2026-001' },
    title: 'Pour Concrete Footings — Block A',
    description: 'Pour 300 cubic meters of M30 concrete grade for basement foundation footings.',
    status: 'COMPLETED',
    priority: 'URGENT',
    assigneeId: 'usr_engineer_1',
    assignee: { id: 'usr_engineer_1', firstName: 'Jordan', lastName: 'Blake', name: 'Jordan Blake' },
    dueDate: '2026-08-10',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'tsk_2',
    projectId: 'prj_1',
    project: { id: 'prj_1', name: 'Downtown Highrise Tower', code: 'PRJ-2026-001' },
    title: 'Install Rebar & Steel Framing Floor 3',
    description: 'Assemble and tie high-tensile TMT steel bars for 3rd floor slab.',
    status: 'IN_PROGRESS',
    priority: 'HIGH',
    assigneeId: 'usr_engineer_1',
    assignee: { id: 'usr_engineer_1', firstName: 'Jordan', lastName: 'Blake', name: 'Jordan Blake' },
    dueDate: '2026-08-25',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'tsk_3',
    projectId: 'prj_2',
    project: { id: 'prj_2', name: 'Suburban Villa Complex', code: 'PRJ-2026-002' },
    title: 'Geotechnical Soil Stability Audit',
    description: 'Conduct core sampling and soil pressure test for Villa Units 10–15.',
    status: 'TODO',
    priority: 'MEDIUM',
    assigneeId: 'usr_site_1',
    assignee: { id: 'usr_site_1', firstName: 'Sam', lastName: 'Rivera', name: 'Sam Rivera' },
    dueDate: '2026-09-05',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

// ── Employees ─────────────────────────────────────────────────────────────────

export const mockEmployees: Array<Record<string, any>> = [
  {
    id: 'emp_1',
    firstName: 'Jordan',
    lastName: 'Blake',
    name: 'Jordan Blake',
    email: 'jordan@prorg.com',
    phone: '+1 555-0192',
    role: 'SITE_ENGINEER',
    designation: 'Senior Structural Engineer',
    employmentType: 'FULL_TIME',
    dailyRate: 350,
    monthlyRate: 7500,
    skills: ['Concrete Structures', 'AutoCAD', 'Site Safety'],
    joinedAt: '2025-01-10',
    isActive: true,
    project: { id: 'prj_1', name: 'Downtown Highrise Tower' },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'emp_2',
    firstName: 'Sarah',
    lastName: 'Supervisor',
    name: 'Sarah Supervisor',
    email: 'sarah@prorg.com',
    phone: '+1 555-0144',
    role: 'FOREMAN',
    designation: 'General Site Foreman',
    employmentType: 'FULL_TIME',
    dailyRate: 280,
    monthlyRate: 6000,
    skills: ['Crew Leadership', 'Masonry', 'Scaffolding'],
    joinedAt: '2025-03-15',
    isActive: true,
    project: { id: 'prj_2', name: 'Suburban Villa Complex' },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

// ── Expenses ──────────────────────────────────────────────────────────────────

export const mockExpenses: Array<Record<string, any>> = [
  {
    id: 'exp_1',
    projectId: 'prj_1',
    project: { id: 'prj_1', name: 'Downtown Highrise Tower' },
    title: 'Ready-Mix Concrete Batch #4 (300 m³)',
    description: 'Grade M30 concrete delivery for basement foundation.',
    category: 'MATERIALS',
    amount: 24500,
    date: '2026-08-12',
    expenseDate: '2026-08-12',
    vendor: 'Ultratech Cement Supplies Ltd',
    invoiceNumber: 'INV-2026-9921',
    isApproved: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'exp_2',
    projectId: 'prj_1',
    project: { id: 'prj_1', name: 'Downtown Highrise Tower' },
    title: 'Crawler Crane & Tower Crane Rental (August)',
    description: 'Monthly rental for 50-ton heavy lifting site crane.',
    category: 'EQUIPMENT',
    amount: 18000,
    date: '2026-08-01',
    expenseDate: '2026-08-01',
    vendor: 'Heavy Machinery Corp',
    invoiceNumber: 'RENT-8831',
    isApproved: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'exp_3',
    projectId: 'prj_2',
    project: { id: 'prj_2', name: 'Suburban Villa Complex' },
    title: 'TMT 16mm Rebar Steel Delivery (50 Tons)',
    description: 'Reinforcement steel delivery for Villa foundation footings.',
    category: 'MATERIALS',
    amount: 32000,
    date: '2026-08-05',
    expenseDate: '2026-08-05',
    vendor: 'Apex Steel Industries',
    invoiceNumber: 'STEEL-4002',
    isApproved: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];
