# SchoolSKILLS LMS (Next.js + React 19 + Prisma + PostgreSQL)

A modern full-stack Learning Management System converted from PHP/MySQL to **Next.js App Router**, **React 19**, **Tailwind CSS v4**, **Prisma ORM**, and **PostgreSQL**, ready for one-click deployment on **Render**.

> Your original PHP files are safely preserved inside [`legacy-php/`](./legacy-php/).

## Features

- **Modern Navy & Orange UI** (`#01172a` & `#f97316`) with responsive mobile drawer navigation, glassmorphic sticky headers, interactive Recharts dashboards, and clean status badges.
- **Public Site**
  - Landing page with live campus counts, features, faculty preview, latest news, and system announcements
  - Searchable Course Catalog (`/courses`), Faculty Directory (`/instructors`), About (`/about`), Newsroom (`/news`), and Contact form (`/contact`)
- **Authentication & Security**
  - Signed HTTP-only JWT sessions (`jose`), bcrypt password hashing, Zod validation, and role-based middleware
  - Login with quick demo buttons, Register (Student / Teacher), Forgot Password & OTP Verification
- **Admin Portal (`/admin`)**
  - Overview dashboard with Recharts Enrollment Bar Chart & User Role Donut Chart
  - User Management (create, filter by role, activate/deactivate, delete)
  - Course Management & Invite Code Regeneration
  - Enrollments, Term & Course Performance Reports, News & System Announcements, Academic Terms, Settings
- **Teacher Portal (`/teacher`)**
  - Dashboard with course enrollment chart and submission progress
  - Course Management with copyable/regenerable invite codes
  - Assignments creator & interactive grading modal
  - Course Materials uploader
  - Interactive Quiz Builder (Multiple Choice, True/False, Short Answer)
  - Rich Announcements (with image upload, external link, and pinning)
  - Gradebook, Enrolled Students, Settings
- **Student Portal (`/student`)**
  - Dashboard with progress percentage, average grade, study time today, pending deadlines, and personal tasks
  - Courses with **search, instructor, and academic term filters**
  - Floating **orange `+` button** to join any course with an invite code (e.g. `CS101A`, `WEB201`)
  - Assignments submission (text + file upload) & comment threads
  - Auto-graded interactive Quizzes
  - Grades, Course Announcements (images & links), Personal Task Planner, Settings, Help

## Demo Credentials

All seeded demo accounts use password: `password123`

| Role | Email | Password |
|------|-------|----------|
| **Admin** | `admin@schoollms.com` | `password123` |
| **Teacher** | `jsmith@schoollms.com` | `password123` |
| **Student** | `astudent@schoollms.com` | `password123` |

Sample course join codes: `CS101A`, `WEB201`, `MTH101`, `PHY101`

---

## Deploy to Render (Recommended)

This project includes a ready-to-use [`render.yaml`](./render.yaml) Blueprint that automatically provisions both the **Node.js Web Service** and a **PostgreSQL Database**.

1. Push this repository to GitHub.
2. Go to [dashboard.render.com](https://dashboard.render.com) → **New +** → **Blueprint**.
3. Select your GitHub repository (`SchoolLMS`).
4. Render detects `render.yaml`, creates:
   - `school-lms-db` (PostgreSQL)
   - `school-lms` (Next.js web service)
   - Auto-generated `AUTH_SECRET` and wired `DATABASE_URL`
5. Click **Apply**. On startup, Render automatically pushes the Prisma schema, seeds sample data (idempotently), and starts Next.js!

### Manual Render Setup (Alternative)
- **Build Command:** `npm install --include=dev && npx prisma generate && npm run build`
- **Start Command:** `npx prisma db push --skip-generate && npx tsx prisma/seed.ts && npm run start`
- **Environment Variables:** `DATABASE_URL`, `AUTH_SECRET`, `NEXT_PUBLIC_APP_URL`, `NODE_ENV=production`

> **Tip for persistent uploads on Render:** Render's free tier uses an ephemeral filesystem. Uploaded images/files work during the current container lifecycle; for permanent production file storage, connect Cloudinary, Supabase Storage, or AWS S3.

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# Update DATABASE_URL to your local PostgreSQL database

# 3. Push schema & seed demo data
npx prisma generate
npx prisma db push
npm run db:seed

# 4. Run dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).
