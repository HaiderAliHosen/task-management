# TaskFlow — Task Management System

A full-stack task management system with role-based access control and audit logging, built with NestJS, Next.js, and PostgreSQL.

---

## 🚀 Quick Start (Docker)

```bash
git clone <your-repo-url>
cd task-management
docker compose up --build
```

Then open **http://localhost:3000** in your browser.

> The backend auto-seeds the database with demo users on first run. No manual DB setup needed.

---

## 🔑 Demo Credentials

| Role  | Email                      | Password   |
|-------|----------------------------|------------|
| Admin | admin@taskmanager.com      | admin123   |
| User  | john@taskmanager.com       | user123    |
| User  | jane@taskmanager.com       | user123    |

---

## 🏗️ Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Frontend  | Next.js 14 (App Router), TypeScript, Tailwind CSS |
| Backend   | NestJS 10, TypeScript               |
| Database  | PostgreSQL 16                       |
| ORM       | TypeORM 0.3                         |
| Auth      | JWT (via @nestjs/jwt + passport-jwt) |
| Container | Docker + Docker Compose             |

---

## 📁 Project Structure

```
task-management/
├── docker-compose.yml
├── README.md
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── main.ts                        # Entry point, CORS, ValidationPipe
│       ├── app.module.ts                  # Root module, TypeORM config
│       ├── auth/
│       │   ├── auth.module.ts
│       │   ├── auth.service.ts            # login(), bcrypt compare
│       │   ├── auth.controller.ts         # POST /api/auth/login
│       │   └── jwt.strategy.ts            # Passport JWT strategy
│       ├── users/
│       │   ├── entities/user.entity.ts    # id, email, password, name, role
│       │   ├── users.service.ts           # seed + CRUD helpers
│       │   ├── users.controller.ts        # GET /api/users, /api/users/assignable
│       │   └── users.module.ts
│       ├── tasks/
│       │   ├── entities/task.entity.ts    # id, title, desc, status, assignedUserId
│       │   ├── dto/task.dto.ts            # CreateTaskDto, UpdateTaskDto, UpdateStatusDto
│       │   ├── tasks.service.ts           # Full CRUD + audit log calls
│       │   ├── tasks.controller.ts        # REST endpoints with role guards
│       │   └── tasks.module.ts
│       ├── audit-logs/
│       │   ├── entities/audit-log.entity.ts  # actor, action, taskId, metadata (jsonb)
│       │   ├── audit-logs.service.ts         # create() + findAll()
│       │   ├── audit-logs.controller.ts      # GET /api/audit-logs (admin only)
│       │   └── audit-logs.module.ts
│       └── common/
│           ├── decorators/
│           │   ├── roles.decorator.ts     # @Roles(Role.ADMIN)
│           │   └── current-user.decorator.ts  # @CurrentUser()
│           ├── guards/
│           │   ├── jwt-auth.guard.ts      # Extends AuthGuard('jwt')
│           │   └── roles.guard.ts         # Checks user.role vs @Roles(...)
│           └── enums/
│               ├── role.enum.ts           # ADMIN | USER
│               ├── task-status.enum.ts    # PENDING | PROCESSING | DONE
│               └── audit-action.enum.ts   # TASK_CREATED | UPDATED | DELETED | STATUS_CHANGED | ASSIGNMENT_CHANGED
└── frontend/
    ├── Dockerfile
    ├── package.json
    ├── next.config.js
    ├── tailwind.config.js
    └── src/
        ├── app/
        │   ├── layout.tsx                 # Root layout
        │   ├── page.tsx                   # Redirects based on role
        │   ├── globals.css                # Design tokens, component classes
        │   ├── login/page.tsx             # Login form with demo fill buttons
        │   └── dashboard/
        │       ├── layout.tsx             # Auth guard + Sidebar layout
        │       ├── page.tsx               # Redirect to role-appropriate page
        │       ├── tasks/page.tsx         # Admin: full task CRUD table
        │       ├── audit-logs/page.tsx    # Admin: audit log viewer
        │       ├── users/page.tsx         # Admin: user list
        │       └── my-tasks/page.tsx      # User: assigned tasks + status update
        ├── components/
        │   ├── layout/Sidebar.tsx         # Role-aware navigation
        │   ├── tasks/TaskModal.tsx        # Create/edit task modal
        │   └── ui/
        │       ├── StatusBadge.tsx        # Color-coded status pill
        │       └── ConfirmModal.tsx       # Delete confirmation dialog
        ├── lib/
        │   ├── api.ts                     # Axios instance with JWT interceptor
        │   └── auth.ts                    # Cookie helpers: getUser, setAuth, clearAuth
        └── types/index.ts                 # Shared TS interfaces
```

---

## 🗄️ Database Schema

### `users`
| Column      | Type         | Notes                    |
|-------------|--------------|--------------------------|
| id          | uuid (PK)    | Auto-generated           |
| email       | varchar      | Unique                   |
| password    | varchar      | bcrypt hashed            |
| name        | varchar      |                          |
| role        | enum         | `admin` \| `user`        |
| created_at  | timestamptz  |                          |
| updated_at  | timestamptz  |                          |

### `tasks`
| Column           | Type        | Notes                          |
|------------------|-------------|--------------------------------|
| id               | uuid (PK)   | Auto-generated                 |
| title            | varchar     | Required                       |
| description      | text        | Nullable                       |
| status           | enum        | `PENDING` \| `PROCESSING` \| `DONE` |
| assigned_user_id | uuid (FK)   | References `users.id`, nullable |
| created_at       | timestamptz |                                |
| updated_at       | timestamptz |                                |

### `audit_logs`
| Column      | Type        | Notes                                              |
|-------------|-------------|----------------------------------------------------|
| id          | uuid (PK)   | Auto-generated                                     |
| actor_id    | uuid (FK)   | References `users.id` — who performed the action   |
| action      | enum        | `TASK_CREATED` \| `TASK_UPDATED` \| `TASK_DELETED` \| `STATUS_CHANGED` \| `ASSIGNMENT_CHANGED` |
| task_id     | uuid        | The affected task (kept even if task is deleted)   |
| task_title  | varchar     | Snapshot of title at log time                      |
| metadata    | jsonb       | Before/after state, or action summary              |
| created_at  | timestamptz |                                                    |

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint          | Access | Description       |
|--------|-------------------|--------|-------------------|
| POST   | /api/auth/login   | Public | Returns JWT token |

### Tasks
| Method | Endpoint                  | Access       | Description               |
|--------|---------------------------|--------------|---------------------------|
| POST   | /api/tasks                | Admin        | Create task               |
| GET    | /api/tasks                | Admin        | List all tasks            |
| GET    | /api/tasks/my-tasks       | User, Admin  | Get tasks assigned to me  |
| GET    | /api/tasks/:id            | Admin        | Get single task           |
| PATCH  | /api/tasks/:id            | Admin        | Full update (title, desc, status, assignee) |
| PATCH  | /api/tasks/:id/status     | User, Admin  | Update status only        |
| DELETE | /api/tasks/:id            | Admin        | Delete task               |

### Users
| Method | Endpoint               | Access | Description              |
|--------|------------------------|--------|--------------------------|
| GET    | /api/users             | Admin  | List all users           |
| GET    | /api/users/assignable  | Admin  | List users with role=user|

### Audit Logs
| Method | Endpoint          | Access | Description         |
|--------|-------------------|--------|---------------------|
| GET    | /api/audit-logs   | Admin  | List all audit logs |

---

## 🔐 Architecture Decisions

### Role-Based Access Control
Guards are applied at controller level using NestJS decorators:
- `JwtAuthGuard` — validates JWT on every protected route
- `RolesGuard` — checks `user.role` against `@Roles(...)` metadata
- Regular users calling admin-only endpoints receive `403 Forbidden`

### Audit Log Design
The audit log stores a **jsonb `metadata` field** with before/after state rather than separate columns. This keeps the schema flexible and allows storing arbitrary context per action type:
- `TASK_CREATED` → full initial state
- `TASK_UPDATED` → `{ before: {...}, after: {...} }`
- `STATUS_CHANGED` → `{ from: "PENDING", to: "DONE" }`
- `ASSIGNMENT_CHANGED` → `{ from: userId, to: userId }`
- `TASK_DELETED` → snapshot of deleted task

`taskTitle` is stored directly on the log row so the audit trail remains readable even after a task is deleted.

### Database
TypeORM `synchronize: true` is used for simplicity in this project (acceptable for a take-home assessment). In production, this would be replaced with TypeORM migrations.

---

## 🤖 AI Usage & Prompts

AI (Claude) was used to accelerate development. Here are the key prompts and rationale:

### Prompt 1 — Architecture Planning
> "I need to build a Task Management System with NestJS backend, Next.js frontend, PostgreSQL with TypeORM, JWT auth, two roles (admin/user), audit logging. Plan the full file structure and data model before writing any code."

**Why:** Getting the architecture laid out first (entities, module boundaries, API surface) prevents costly refactoring mid-build and ensures the audit log design is correct from the start.

### Prompt 2 — Backend Scaffolding
> "Generate the complete NestJS backend for this task management system: User entity with role enum, Task entity, AuditLog entity with jsonb metadata. Include JWT strategy, RolesGuard, CurrentUser decorator, and a TasksService that calls AuditLogsService on every mutating operation."

**Why:** NestJS has significant boilerplate (modules, decorators, DTOs). AI handles the repetitive wiring so focus can stay on business logic — especially the audit trail implementation which needs careful before/after state capture.

### Prompt 3 — Frontend UI
> "Build a dark-themed Next.js 14 App Router frontend for this task management system. Admin gets a tasks table with create/edit/delete modals, audit log viewer with action badges, and users list. Regular user gets an expandable task list with inline status update buttons. Use CSS variables for theming, no UI library."

**Why:** Generating the complete CRUD UI, modals, and responsive layout from scratch is time-intensive. AI handles the component scaffolding while keeping the design system consistent through CSS variables.

### Prompt 4 — Docker Setup
> "Write a docker-compose.yml that orchestrates postgres:16-alpine, the NestJS backend, and Next.js frontend. The backend should wait for postgres health check before starting. Use environment variables for all config."

**Why:** Docker Compose with proper health checks and service dependencies is easy to get wrong. AI generates a correct config quickly.

---

## 🛠️ Local Development (without Docker)

### Prerequisites
- Node.js 20+
- PostgreSQL 16 running locally

### Backend
```bash
cd backend
cp .env.example .env
# Edit .env with your local DB credentials
npm install
npm run start:dev
```

### Frontend
```bash
cd frontend
cp .env.example .env
# Set NEXT_PUBLIC_API_URL=http://localhost:3001/api
npm install
npm run dev
```

---

## ✅ Feature Checklist

- [x] JWT Authentication
- [x] Role-based access (Admin / User)
- [x] Predefined users — no registration flow
- [x] Task CRUD (Admin)
- [x] Task assignment to users (Admin)
- [x] Status update by assigned user
- [x] Audit log for all mutations
- [x] Audit log metadata: actor, action, target, before/after
- [x] Docker Compose — `docker compose up` starts everything
- [x] Database auto-seeded with demo users
