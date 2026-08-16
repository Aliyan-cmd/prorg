/**
 * Format a number as currency (USD by default)
 */
export declare function formatCurrency(amount: number, currency?: string): string;
/**
 * Format a date string to a human-readable format
 */
export declare function formatDate(dateString: string, format?: 'short' | 'medium' | 'long'): string;
/**
 * Calculate the percentage of a value relative to a total
 */
export declare function calculatePercentage(value: number, total: number): number;
/**
 * Calculate remaining budget
 */
export declare function calculateRemainingBudget(budget: number, spent: number): number;
/**
 * Get days between two dates
 */
export declare function getDaysBetween(startDate: string, endDate: string): number;
/**
 * Check if a project is overdue
 */
export declare function isOverdue(expectedEndDate: string, status: string): boolean;
/**
 * Get initials from a name
 */
export declare function getInitials(firstName: string, lastName: string): string;
/**
 * Format file size to human-readable string
 */
export declare function formatFileSize(bytes: number): string;
//# sourceMappingURL=index.d.ts.map