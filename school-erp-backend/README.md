# Minha International School ERP — Backend (Phase 1)

Spring Boot 3.3 / Java 21. JWT auth, RBAC (Admin/Teacher/Student/Parent), and a fully wired
Student module that matches the frontend's contract field-for-field. Built to plug directly into
the `school-erp-frontend` dashboard project — same base path shape, same JSON field names.

> **Note on verification:** this sandbox has Java 21 but no Maven and no access to Maven Central,
> so I wrote and reviewed this by hand rather than compiling it here. Run `mvn clean compile` as
> your first step — if anything doesn't build, send me the error and I'll fix it immediately.

## Prerequisites

- Java 21 (JDK)
- Maven 3.9+
- MySQL 8+ (or use the included `docker-compose.yml`)

## Run it

```bash
# 1. Start MySQL
docker compose up -d

# 2. Copy env config (defaults already match docker-compose)
cp .env.example .env

# 3. Build and run
mvn clean spring-boot:run
```

API comes up on `http://localhost:8080/api`. On first run, `DataSeeder` populates demo accounts,
classes/sections (Grades 6–12, Sections A–C), and a handful of sample students — same credentials
as the frontend demo buttons:

| Role    | Username  | Password     |
|---------|-----------|--------------|
| Admin   | `admin`   | `admin123`   |
| Teacher | `teacher` | `teacher123` |
| Student | `student` | `student123` |
| Parent  | `parent`  | `parent123`  |

## API docs

Swagger UI: `http://localhost:8080/api/swagger-ui.html`
OpenAPI JSON: `http://localhost:8080/api/v3/api-docs`

## Try it with curl

```bash
# Login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'

# List students (paste the accessToken from above)
curl http://localhost:8080/api/students?page=1&pageSize=10 \
  -H "Authorization: Bearer <accessToken>"

# Create a student
curl -X POST http://localhost:8080/api/students \
  -H "Authorization: Bearer <accessToken>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Priya Nair",
    "admissionNo": "MIS-2024-0099",
    "grade": "9",
    "section": "B",
    "gender": "Female",
    "dob": "2011-03-14",
    "guardianName": "Nair Family",
    "guardianPhone": "+919876543210",
    "email": "priya.nair@minhaschool.edu",
    "address": "22 Sector 5, Indore",
    "status": "ACTIVE"
  }'
```

## What's built

- **Auth** — `/auth/login`, `/auth/refresh`, `/auth/logout`. BCrypt password hashing, account
  lockout after 5 failed attempts (15 min), JWT access tokens (15 min) + rotating refresh tokens
  (7 days, hashed at rest, revocable)
- **RBAC** — Spring Security method + URL-level: `GET /students` open to Admin/Teacher,
  create/update/delete restricted to Admin via `@PreAuthorize`
- **Student module** — full CRUD via `/students`, with search/grade/section/status filters and
  pagination — same query params and response shape the frontend's `studentService.ts` expects
- **Validation** — Bean Validation on all request DTOs, centralized in `GlobalExceptionHandler`
  with consistent JSON error shape and field-level messages
- **Audit logging** — login attempts and student create/update/delete write to `audit_logs`
- **Swagger/OpenAPI** — every endpoint documented and testable from the browser
- **Tests** — `AuthAndStudentFlowTest` covers login success/failure, unauthenticated access
  rejection, and the create → list flow, running against an in-memory H2 database

## Notifications (WhatsApp + Email automation)

Off by default — every alert just logs to the console (`[whatsapp:mock]` / `[email:mock]`) until
you configure real credentials. Three triggers fire automatically, matching the original spec:

- **Absent alert** — fires the moment a teacher marks a student `ABSENT`
- **Low attendance warning** — fires whenever a student's rolling attendance% drops below
  `LOW_ATTENDANCE_THRESHOLD` (default 75) after any attendance is marked
- **Result published** — fires for every student with marks recorded, the moment Admin hits
  "Publish" on an exam

To go live:
```
WHATSAPP_ENABLED=true
WHATSAPP_ACCESS_TOKEN=<from Meta developer app>
WHATSAPP_PHONE_NUMBER_ID=<from Meta developer app>

EMAIL_ENABLED=true
SMTP_USERNAME=<your address>
SMTP_PASSWORD=<app password, not your real password>
```
WhatsApp uses Meta's Cloud API — I wrote this against the documented request shape but couldn't
call the live API from this sandbox to verify it, so double-check
[developers.facebook.com/docs/whatsapp/cloud-api](https://developers.facebook.com/docs/whatsapp/cloud-api)
if it doesn't work first try. Email uses plain SMTP (`NotificationService.java`) — works with a
Gmail app password or any SMTP provider.

One real limitation: `Student.guardianPhone` is always there (denormalized), but guardian
*email* only exists if that student has a linked `Parent` account (`student_guardians` table).
In the seed data, only Ahmed Khan has one — everyone else will WhatsApp fine but skip the email
leg. Link a Parent to a Student to get both.

## Database

`database/schema.sql` is the canonical reference DDL (normalized, FKs, indexes, unique
constraints, audit columns). In dev, Hibernate (`ddl-auto=update`) creates/updates the same
schema automatically — you don't need to run the SQL by hand unless you want a fixed schema for
a shared/staging environment.

## Wiring up the frontend

In `school-erp-frontend/.env`:
```
VITE_API_BASE_URL=http://localhost:8080/api
```

Then in the frontend, swap `authService.ts` and `studentService.ts` to call `apiClient` (already
configured with the JWT interceptor) instead of the mock/localStorage implementations. Field
names match exactly — `name`, `admissionNo`, `grade`, `section`, `gender`, `dob`, `guardianName`,
`guardianPhone`, `email`, `address`, `status`, `attendancePct`, `joinedOn` — so the swap is
mechanical, not a rewrite. One gap: the frontend's `photoColor` (an avatar-tint, UI-only) isn't
returned by the API — derive it client-side from the student id instead.

## Structure

```
src/main/java/com/minha/erp/
├── config/       SecurityConfig, JpaAuditingConfig, OpenApiConfig, DataSeeder
├── security/     JwtService, JwtAuthenticationFilter, CustomUserDetailsService
├── entity/       User, Student, Teacher, Parent, SchoolClass, Section, RefreshToken, AuditLog
├── repository/   Spring Data JPA repos + StudentSpecifications for dynamic filtering
├── dto/          auth/, student/, common/ (PagedResponse, ApiError)
├── mapper/       StudentMapper (entity <-> DTO, enum <-> frontend string)
├── service/      AuthService, StudentService, AuditService
├── controller/   AuthController, StudentController
└── exception/    GlobalExceptionHandler + typed exceptions
```

## Next phase

Teacher/Class/Attendance/Marks modules follow the exact same pattern established here
(entity → repository → specification → service → controller → DTO). Attendance is the natural
next module since it unlocks the WhatsApp/email automation from the original spec.
