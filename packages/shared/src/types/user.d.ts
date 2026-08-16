export type UserRole = 'ADMIN' | 'PROJECT_MANAGER' | 'ENGINEER' | 'VIEWER';
export interface User {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: UserRole;
    avatarUrl?: string;
    createdAt: string;
    updatedAt: string;
}
export interface AuthUser {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: UserRole;
}
export interface LoginCredentials {
    email: string;
    password: string;
}
export interface AuthResponse {
    token: string;
    user: AuthUser;
}
//# sourceMappingURL=user.d.ts.map