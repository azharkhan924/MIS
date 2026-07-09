# Minha International School ERP — Frontend

React 19 + TypeScript + Vite + Tailwind v4. Wired to the real `school-erp-backend` (Spring Boot)
for auth and Student Management — everything else is still mocked or scaffolded until later
phases land.

## Run it

```bash
npm install
npm run dev
```

Opens on http://localhost:5173. Requires `school-erp-backend` running on
`http://localhost:8080` (see `.env` — `VITE_API_BASE_URL`).

## Demo logins

Single login page auto-detects the role from the username. These are the same accounts seeded
by the backend's `DataSeeder` on first run.

| Role    | Username  | Password     |
|---------|-----------|--------------|
| Admin   | `admin`   | `admin123`   |
| Teacher | `teacher` | `teacher123` |
| Student | `student` | `student123` |
| Parent  | `parent`  | `parent123`  |

## What's live vs. mocked

**Live (talks to the real API):**
- Login / logout / token refresh (`authService.ts`) — JWT stored, auto-refreshed on 401
- Student Management — search, filter, pagination, create, edit, delete (`studentService.ts`)

**Still mocked / scaffolded** (no backend module yet):
- Dashboard charts (attendance trend, admissions, fee collection) — illustrative numbers
- Every other sidebar module (Attendance, Marks, Fees, Library, Transport, Complaints, etc.) —
  routed, role-gated, shows an honest "not wired yet" state

## Structure

```
src/
├── components/   ui primitives, layout (Sidebar/Topbar), charts, forms
├── hooks/        useAuth
├── layouts/      DashboardLayout
├── mock/         demo account list (used for the login page's quick-fill buttons only)
├── pages/        auth, admin, teacher, student, parent
├── services/      authService, studentService (both call the real API), apiClient (JWT + auto-refresh)
├── types/        shared TS interfaces
└── utils/        role → nav/theme config
```

## Next phase

Teacher/Attendance/Marks/Fees modules — same pattern as Student Management: a service in
`services/`, a page in `pages/<role>/`, wired into the existing sidebar nav.

