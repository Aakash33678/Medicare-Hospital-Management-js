# Hospital Management System (Next.js + Prisma)

A role-based hospital management system built with Next.js App Router and Prisma. The app includes receptionist, doctor, patient, and analytics workflows, backed by PostgreSQL (Neon-compatible).

## Features

- Receptionist flow:
  - Register patients and add queue entries
  - View queue and ward occupancy
  - Receptionist login endpoint
- Doctor flow:
  - Doctor login
  - Doctor dashboard and consultation endpoints
- Patient flow:
  - Lookup status by patient ID
- Dashboard/analytics:
  - System dashboard snapshots
  - Analytics endpoints
- Prisma data layer:
  - Doctor, Receptionist, Patient, QueueEntry, Ward, Consultation models

## Tech Stack

- Next.js 16 (App Router)
- React 18
- JavaScript / JSX 
- Tailwind CSS v4 + Radix UI-based components
- SWR for client data fetching
- Prisma ORM with PostgreSQL

## Project Structure (Current)

- `app/`
  - `layout.jsx`
  - `page.jsx`
  - `dashboard/page.jsx`
  - `receptionist/page.jsx`
  - `doctor/login/page.jsx`
  - `doctor/dashboard/page.jsx`
  - `patient/page.jsx`
  - `analytics/page.jsx`
  - `api/` (JavaScript route handlers)
    - `patients/route.js`
    - `patient/[id]/route.js`
    - `queue/route.js`
    - `queue/[id]/route.js`
    - `doctors/route.js`
    - `login/route.js`
    - `receptionist/login/route.js`
    - `wards/route.js`
    - `dashboard/route.js`
    - `consultations/route.js`
    - `analytics/route.js`
- `components/`
  - `doctor/`
  - `receptionist/`
  - `patient/`
  - `dashboard/`
  - `landing/`
  - `navbar/`
  - `ui/`
- `lib/`
  - `prisma.js`
  - `utils.js`
- `prisma/`
  - `schema.prisma`
  - `doctorseed.js`
- `prisma.config.ts`

## Environment Setup

Create `.env` with your PostgreSQL URL:

```env
DATABASE_URL="postgresql://user:password@host/database?sslmode=require"
```

Notes:
- Neon URLs work as-is.
- `prisma.config.ts` loads `.env` using `dotenv/config`.

## Getting Started (Windows PowerShell)

1. Install dependencies

```powershell
npm install
```

2. Generate Prisma Client

```powershell
npm run prisma:generate
```

3. Push schema to database

```powershell
npm run prisma:push
```

4. Seed sample data

```powershell
node prisma/doctorseed.js
```

5. Start development server

```powershell
npm run dev
```

Open `http://localhost:3000`.

## Prisma + Database Notes

- Datasource provider: `postgresql`
- URL source: `DATABASE_URL`
- Runtime client: `lib/prisma.js` (uses `@prisma/adapter-pg`)
- Ward names are unique at DB level (`Ward.name @unique`)
- `prisma/doctorseed.js` is idempotent for doctors and wards

## Scripts

- `npm run dev` - Start Next.js in development
- `npm run build` - Build app
- `npm run start` - Start production build
- `npm run prisma:generate` - Generate Prisma client
- `npm run prisma:push` - Push schema to DB
- `npm run prisma:studio` - Open Prisma Studio

Note: `npm run prisma:seed` currently points to `prisma/seed.js` in `package.json`, but this project uses `prisma/doctorseed.js`. Use `node prisma/doctorseed.js` unless you update that script.

## API Summary

- `POST /api/patients` - register patient and queue entry
- `GET /api/patient/[id]` - fetch patient status
- `GET /api/queue` - list queue
- `PATCH /api/queue/[id]` - update queue status
- `GET/POST /api/doctors` - list/create doctors
- `POST /api/login` - doctor login
- `POST /api/receptionist/login` - receptionist login
- `GET /api/wards` - ward list
- `GET /api/dashboard` - dashboard snapshot
- `GET/POST /api/consultations` - consultations data
- `GET /api/analytics` - analytics data

## Troubleshooting

- Prisma cannot find database URL:
  - Ensure `DATABASE_URL` exists in `.env`
  - Run `npm run prisma:generate`
- Database connection issues:
  - Verify URL, host, and SSL options (`sslmode=require`)
- Check data directly:

```powershell
npm run prisma:studio
```

