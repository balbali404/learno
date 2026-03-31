# Learno SDC — Backend

Smart Digital Classroom platform backend built with **Express.js**, **Prisma ORM**, **PostgreSQL**, and **TypeScript**.

## Prerequisites

- **Node.js** ≥ 18
- **PostgreSQL** database (local or remote like [Neon](https://neon.tech), [Supabase](https://supabase.com), etc.)
- **Git**

## Getting Started

### 1. Clone the repo

```bash
git clone https://github.com/YOUR_USERNAME/learno-sdc.git
cd learno-sdc/backend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

```bash
cp .env.example .env
```

Open `.env` and fill in your values:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/learno?schema=public"
JWT_ACCESS_SECRET="your-random-secret-here"
JWT_REFRESH_SECRET="another-random-secret-here"
```

> **Tip:** Generate secrets with `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`

### 4. Push schema to database

```bash
npx prisma db push
```

This creates all the tables in your PostgreSQL database based on the Prisma schema.

### 5. Generate Prisma client

```bash
npx prisma generate
```

### 6. Seed the database (optional — adds test users)

```bash
npx tsx prisma/seed.ts
```

This creates test accounts you can use:

| Role | Email | Password |
|------|-------|----------|
| SUPER_ADMIN | `admin@learno.com` | `Admin123!` |
| SCHOOL_ADMIN | `principal@springfield.edu` | `Admin123!` |
| TEACHER | `edna@springfield.edu` | `Password123!` |
| TEACHER | `hoover@springfield.edu` | `Password123!` |
| GUARDIAN | `homer@simpsons.com` | `Password123!` |
| STUDENT | `bart@simpsons.com` | `Password123!` |
| STUDENT | `lisa@simpsons.com` | `Password123!` |

### 7. Run the dev server

```bash
npm run dev
```

Server starts at **http://localhost:4000**. Health check: `GET http://localhost:4000/api/health`

## API Routes Overview

### Auth (`/api/auth`)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/login` | ❌ | Login (pass `role` to select login type) |
| POST | `/register` | ❌ | Guardian self-registration |
| POST | `/create-student` | 🔒 GUARDIAN | Guardian creates a student account |
| POST | `/refresh-token` | ❌ | Rotate access token |
| POST | `/logout` | 🔒 | Logout |
| GET | `/me` | 🔒 | Get current user |

### Admin (`/api/admin`) — SUPER_ADMIN only
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/schools` | List all schools |
| GET | `/schools/:id` | Get school details |
| POST | `/schools` | Create school + first admin |
| PUT | `/schools/:id` | Update school |
| DELETE | `/schools/:id` | Delete school |
| GET | `/users` | List all users (filterable) |
| GET | `/users/:id` | Get user details |
| DELETE | `/users/:id` | Delete user |
| GET | `/stats` | Platform statistics |

### School (`/api/school`) — SCHOOL_ADMIN only
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/co-admins` | Add co-admin |
| POST | `/teachers` | Add teacher |
| GET | `/teachers` | List teachers |
| DELETE | `/teachers/:id` | Remove teacher |
| GET | `/enrollments/pending` | View pending student enrollments |
| POST | `/enrollments/handle` | Approve/reject enrollment |
| GET | `/students` | List students |
| DELETE | `/students/:id` | Remove student |
| POST | `/classes` | Create class |
| GET | `/classes` | List classes |
| DELETE | `/classes/:id` | Delete class |
| POST | `/subjects` | Create subject |
| GET | `/subjects` | List subjects |
| DELETE | `/subjects/:id` | Delete subject |
| POST | `/timetable` | Create timetable entry |
| GET | `/timetable` | View timetable |
| DELETE | `/timetable/:id` | Delete timetable entry |

## Roles

| Role | Who | Created by |
|------|-----|------------|
| `SUPER_ADMIN` | Platform administrator | Seed / manual |
| `SCHOOL_ADMIN` | School principal/admin | SUPER_ADMIN creates school |
| `TEACHER` | Teacher | SCHOOL_ADMIN |
| `GUARDIAN` | Parent/guardian | Self-registration |
| `STUDENT` | Student | GUARDIAN (school approves) |

> Each account has **exactly one role**. If a teacher wants to also be a guardian, they create a separate account with a different email.

## Git Workflow

```bash
# Check status
git status

# Stage all changes
git add .

# Commit
git commit -m "your commit message"

# Push to GitHub
git push origin main
```

### First time pushing to GitHub?

```bash
# Create a new repo on GitHub, then:
git remote add origin https://github.com/YOUR_USERNAME/learno-sdc.git
git branch -M main
git push -u origin main
```

## Project Structure

```
backend/
├── prisma/
│   ├── schema.prisma    # Database schema
│   └── seed.ts          # Test data seeder
├── src/
│   ├── config/          # Prisma client
│   ├── core/
│   │   ├── middleware/   # auth, rbac, error handler, validation
│   │   └── validators/   # Zod schemas
│   ├── modules/
│   │   ├── auth/        # Login, register, student creation
│   │   ├── admin/       # Platform admin (SUPER_ADMIN)
│   │   └── school/      # School management (SCHOOL_ADMIN)
│   ├── utils/           # Token generation
│   └── server.ts        # Express app entry point
├── .env.example
├── package.json
└── tsconfig.json
```

## Useful Commands

```bash
npm run dev              # Start dev server (hot reload)
npm run build            # Compile TypeScript
npm start                # Run compiled JS (production)
npx prisma studio        # Open visual DB browser
npx prisma db push       # Push schema to DB (no migration)
npx prisma migrate dev   # Create and apply migration
npx prisma generate      # Regenerate Prisma client
npx tsc --noEmit         # Type-check without building
```
