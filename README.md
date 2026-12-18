# FSD-42: Dependency-Based Task Execution System (Frontend)

React + Vite single-page application for **FSD-42: Dependency-Based Task Execution System**, integrating with the Spring Boot + MongoDB Atlas + JWT backend.

---

## Project Overview

This frontend provides role-based authentication and dedicated workspaces for `CREATOR` and `EXECUTOR` users so that task dependencies are configured, tracked, and strictly enforced by the backend database:

- **CREATOR Dashboard (`/creator`)**: Create tasks with optional descriptions and prerequisite dependencies, assign tasks to registered `EXECUTOR` users, and monitor live execution and dependency statuses.
- **EXECUTOR Dashboard (`/executor`)**: View assigned tasks, inspect prerequisite task completion status directly from MongoDB, and execute eligible tasks (while demonstrating live `409 Conflict` backend rejection if execution is attempted before dependencies complete).

---

## Tech Stack

- **Framework**: React 18 + Vite 6
- **Routing & RBAC**: React Router DOM 6 (`ProtectedRoute` role enforcement)
- **HTTP Client**: Axios (JWT Bearer interceptor + environment-based API base URL)
- **Icons**: Lucide React
- **Hosting**: Vercel (`vercel.json` SPA rewrites)

---

## User Roles & Permissions

| Role | Allowed Frontend Views | Actions |
| :--- | :--- | :--- |
| `CREATOR` | `/creator` | Create tasks, select optional dependency task, assign executor, inspect task & dependency status |
| `EXECUTOR` | `/executor` | View assigned tasks, inspect dependency eligibility, execute/complete tasks |

Accessing a dashboard belonging to another role redirects to `/unauthorized` (`403`).

---

## Backend API Endpoints Consumed

- `POST /api/auth/register` — User registration (`CREATOR` / `EXECUTOR`)
- `POST /api/auth/login` — Login and JWT issuance
- `GET /api/auth/me` — Verify active JWT session
- `POST /api/tasks` — Create task with optional `dependencyTaskId` (`CREATOR`)
- `GET /api/tasks` — List created tasks (`CREATOR`)
- `GET /api/tasks/executors` — List registered `EXECUTOR` accounts (`CREATOR`)
- `GET /api/tasks/my-tasks` — List assigned tasks (`EXECUTOR`)
- `GET /api/tasks/{id}/dependency-status` — Live MongoDB dependency check
- `GET /api/tasks/{id}/execution-status` — Live MongoDB execution status
- `PUT /api/tasks/{id}/complete` — Execute/complete task (`EXECUTOR`, returns `409 Conflict` if dependency is `PENDING`)

---

## Database Schema (Backend MongoDB Collections)

- **`users`**: `_id`, `name`, `email` (unique), `password` (BCrypt hash), `role` (`CREATOR` | `EXECUTOR`), `createdAt`
- **`tasks`**: `_id`, `title`, `description`, `dependencyTaskId`, `assignedExecutorId`, `createdBy`, `status` (`PENDING` | `COMPLETED`), `createdAt`, `updatedAt`, `version`

---

## Environment Variables

Copy `.env.example` to `.env`:

```env
VITE_API_BASE_URL=http://localhost:8080
```

---

## Local Setup & Run

```bash
git clone https://github.com/lokeshwaran-rp/Frontend.git
cd Frontend
npm install
cp .env.example .env
npm run dev
```

Build for production:
```bash
npm run build
```

---

## Deployment Instructions (Vercel)

1. Push this repository to GitHub (`https://github.com/lokeshwaran-rp/Frontend`).
2. Import the repository in **Vercel** (Framework Preset: `Vite`, Build Command: `npm run build`, Output Directory: `dist`).
3. Set Environment Variable:
   - `VITE_API_BASE_URL=https://<your-render-backend>.onrender.com`
4. Deploy (`vercel.json` handles client-side route rewrites).

---

## Links

- **Frontend GitHub Repository**: https://github.com/lokeshwaran-rp/Frontend
- **Backend GitHub Repository**: https://github.com/lokeshwaran-rp/BACKEND
- **Live Frontend URL**: https://fsd42-task-execution-frontend.vercel.app
- **Live Backend URL**: https://dependency-task-execution-backend.onrender.com
- **Live Backend Health Check**: https://dependency-task-execution-backend.onrender.com/api/health
- **Live Swagger Docs**: https://dependency-task-execution-backend.onrender.com/swagger-ui/index.html
