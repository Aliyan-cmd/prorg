# Prorg — Construction Project Management Platform

**Prorg** (OpenConstruction-inspired) is a modern, full-stack construction project management web application built for general contractors, project managers, site engineers, accountants, and field crews.

---

## Tech Stack

- **Frontend**: React 19 + TypeScript, Vite 6, Tailwind CSS, shadcn/ui (Radix UI), Lucide React, TanStack Query v5, React Hook Form, Zod.
- **Backend**: Node.js, Express, TypeScript, JWT (`jsonwebtoken`), `bcryptjs` password hashing, Zod request validation.
- **Database / ORM**: PostgreSQL + Prisma ORM (with in-memory `mockStore` fallback for local dev when Postgres is offline).
- **Shared Package**: `@prorg/shared` monorepo package containing TypeScript types, Zod schemas, and utility functions.

---

## Authentication & Authorization System

Prorg includes a complete production-grade authentication and Role-Based Access Control (RBAC) system.

### Features
1. **User Registration**: `POST /api/v1/auth/register` with Zod input validation (`registerSchema`) and role selection.
2. **User Login**: `POST /api/v1/auth/login` returning JWT token + user profile.
3. **Session Persistence**: Stored token revalidation on mount via `GET /api/v1/auth/me`. Auto-logout on token expiration.
4. **User Profile**: `GET /api/v1/auth/me` and `PATCH /api/v1/auth/me` to update name, phone, and avatar URL.
5. **Password Management**: `PATCH /api/v1/auth/me/password` with bcrypt verification of current password and Zod strength checks for new password.
6. **Protected Frontend Routes**: `<AppLayout />` verifies session before rendering protected routes. Unauthenticated users are redirected to `/login`.
7. **Public Route Guards**: Authenticated users visiting `/login` or `/register` are automatically redirected to the dashboard (`/`).
8. **Role-Based Header Dropdown**: Quick access to user profile, role badge, change password, and sign-out.

---

## System Roles

| Role | Key Permissions & Responsibilities |
|---|---|
| **Admin** (`ADMIN`) | Full administrative access to all modules, settings, and user management. |
| **Project Manager** (`PROJECT_MANAGER`) | Create/edit projects, allocate budgets, assign tasks, approve expenses. |
| **Site Engineer** (`SITE_ENGINEER`) | Manage daily tasks, log site work progress, track materials and site issues. |
| **Accountant** (`ACCOUNTANT`) | Manage expenses, review invoices, audit project budgets and cost reports. |
| **Employee** (`EMPLOYEE`) | Standard field staff access; view assigned tasks, submit labour hours. |
| **Viewer** (`VIEWER`) | Read-only access across all modules for external auditors or clients. |

---

## Pre-Configured Demo Accounts

When running locally in development mode (with or without PostgreSQL), you can log in using these demo credentials:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@prorg.com` | `admin123` |
| Project Manager | `manager@prorg.com` | `manager123` |
| Site Engineer | `site@prorg.com` | `site123` |
| Accountant | `accountant@prorg.com` | `acct123` |
| Engineer (Legacy) | `engineer@prorg.com` | `engineer123` |

---

## API Routes Reference

### Auth Routes (`/api/v1/auth`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/login` | Public | Authenticate with email/password, returns JWT token |
| `POST` | `/register` | Public | Register a new account |
| `GET` | `/me` | Protected | Fetch current user profile |
| `PATCH` | `/me` | Protected | Update profile (first name, last name, phone, avatar) |
| `PATCH` | `/me/password` | Protected | Change password (verifies current password) |

---

## Getting Started & Local Development

### Prerequisites
- Node.js >= 18
- `pnpm` >= 8

### Installation

```bash
# Clone the repository
git clone https://github.com/your-org/prorg.git
cd prorg

# Install dependencies across monorepo
pnpm install

# Build shared package
cd packages/shared && pnpm build && cd ../..
```

### Running Development Servers

```bash
# Start both apps/server (port 3001) and apps/web (port 5174) in parallel
pnpm dev
```

Open `http://localhost:5174` in your browser.

---

## Database Setup & Migration Note

Prorg uses Prisma with PostgreSQL. If PostgreSQL is running:

```bash
# Apply migrations
cd apps/server
npx prisma migrate dev

# Seed demo data
npx prisma db seed
```

> **Note**: In local development, if PostgreSQL is disconnected, the server automatically falls back to an in-memory `mockStore`, allowing all authentication, project management, task creation, and profile features to run seamlessly without database setup.

---

## License

MIT License © 2026 Prorg Construction Platform
# prorg
