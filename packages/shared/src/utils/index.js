"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.formatCurrency = formatCurrency;
exports.formatDate = formatDate;
exports.calculatePercentage = calculatePercentage;
exports.calculateRemainingBudget = calculateRemainingBudget;
exports.getDaysBetween = getDaysBetween;
exports.isOverdue = isOverdue;
exports.getInitials = getInitials;
exports.formatFileSize = formatFileSize;
/**
 * Format a number as currency (USD by default)
 */
function formatCurrency(amount, currency = 'USD') {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency,
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
}
/**
 * Format a date string to a human-readable format
 */
function formatDate(dateString, format = 'medium') {
    const date = new Date(dateString);
    const options = {
        short: { month: 'numeric', day: 'numeric', year: '2-digit' },
        medium: { month: 'short', day: 'numeric', year: 'numeric' },
        long: { month: 'long', day: 'numeric', year: 'numeric' },
    }[format];
    return new Intl.DateTimeFormat('en-US', options).format(date);
}
/**
 * Calculate the percentage of a value relative to a total
 */
function calculatePercentage(value, total) {
    if (total === 0)
        return 0;
    return Math.round((value / total) * 100);
}
/**
 * Calculate remaining budget
 */
function calculateRemainingBudget(budget, spent) {
    return Math.max(0, budget - spent);
}
/**
 * Get days between two dates
 */
function getDaysBetween(startDate, endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}
/**
 * Check if a project is overdue
 */
function isOverdue(expectedEndDate, status) {
    if (status === 'COMPLETED' || status === 'CANCELLED')
        return false;
    return new Date(expectedEndDate) < new Date();
}
/**
 * Get initials from a name
 */
function getInitials(firstName, lastName) {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}
/**
 * Format file size to human-readable string
 */
function formatFileSize(bytes) {
    if (bytes === 0)
        return '0 B';
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`;
}
//# sourceMappingURL=index.js.map