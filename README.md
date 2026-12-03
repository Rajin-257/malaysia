# MediTrack — Medical Report Management System

Multi-tenant web app for worker medical registrations, PDF report uploads, status tracking, and agency monitoring.

## Stack

- **Frontend:** React + Vite + Tailwind CSS + TanStack Query
- **Backend:** Node.js + Express + Prisma
- **Database:** MySQL 8
- **Auth:** JWT in HTTP-only cookies + RBAC + tenant isolation

## Roles

| Role | Access |
|------|--------|
| Super Admin | Create/manage hospitals |
| Hospital | Agents, agencies, workers, PDF uploads, status updates |
| Agency | Read-only dashboard + worker/report search |
| Agent | Account shell (ops permissions reserved) |
| Public | Find Report with name + passport verification |

## Quick Start

### 1. Start MySQL

```bash
docker compose up -d
```

Wait until the container is healthy.

### 2. Configure API

`server/.env` is already prepared for local Docker MySQL:

```env
DATABASE_URL="mysql://mrms:mrms_secret@localhost:3307/medical_reports"
```

### 3. Install & migrate

```bash
npm --prefix server install
npm --prefix client install
npm run db:setup
```

### 4. Run

```bash
# terminal 1
npm run dev:server

# terminal 2
npm run dev:client
```

- App: http://localhost:5173
- API: http://localhost:4000/api/v1/health

## Default Super Admin

- Username: `superadmin`
- Password: `SuperAdmin@123`

Change these in production via `server/.env`.

## Suggested Demo Flow

1. Login as Super Admin → create a hospital.
2. Login as that hospital → create an agency and an agent.
3. Register a worker with passport + agency.
4. Upload a PDF medical report and set Fit / Unfit / Failed Up.
5. Login as the agency → verify dashboard stats and search.
6. Open **Find Report** publicly with worker name + passport.

## Security Highlights

- Passport numbers encrypted at rest (AES-256-GCM)
- HMAC hash used for exact passport lookup
- PDF signature validation + private storage
- Role + tenant checks on every protected API
- Audit logging for critical actions
- Rate limits on login and public search

## Open Defaults Applied

From the PRD open questions, this build uses:

1. Hospitals create/associate agencies
2. Agents are account-managed only (no worker/report ops yet)
3. Agency is required on worker registration
4. Passport uniqueness is per hospital
5. `FAILED_UP` kept as a distinct status
6. Public access requires worker name + passport, then short-lived token for PDF
7. Status is set manually by hospital staff
8. Previous report versions remain available

## Project Layout

```text
client/   React frontend
server/   Express API + Prisma
docker-compose.yml
```
