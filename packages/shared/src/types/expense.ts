// Expense types
export type ExpenseCategory =
  | 'LABOUR'
  | 'MATERIALS'
  | 'EQUIPMENT'
  | 'SUBCONTRACTOR'
  | 'PERMITS'
  | 'UTILITIES'
  | 'TRANSPORTATION'
  | 'MISCELLANEOUS';

export interface Expense {
  id: string;
  projectId: string;
  project?: {
    id: string;
    name: string;
  };
  title: string;
  description?: string;
  category: ExpenseCategory;
  amount: number;
  date: string;
  expenseDate?: string;
  vendor?: string;
  invoiceNumber?: string;
  receiptUrl?: string;
  approvedById?: string;
  isApproved: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateExpenseDto {
  projectId: string;
  title: string;
  description?: string;
  category: ExpenseCategory;
  amount: number;
  date: string;
  vendor?: string;
  invoiceNumber?: string;
}

// Budget types
export interface Budget {
  id: string;
  projectId: string;
  category: ExpenseCategory;
  allocatedAmount: number;
  spentAmount: number;
  remainingAmount: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBudgetDto {
  projectId: string;
  category: ExpenseCategory;
  allocatedAmount: number;
  notes?: string;
}
