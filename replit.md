# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Project: Edu-Portal

A full-stack E-Learning Management System for computer science courses targeting Indian students.

### Features
- 30+ CS courses: C, C++, Java, Python, DSA, AI/ML, NLP, Cloud Computing, OS, Discrete Math, ANN, Software Engineering, Cybersecurity, Web Dev, Mobile Dev, Data Science, etc.
- Indian payment methods: UPI, Credit/Debit Card (VISA/Mastercard/RuPay), Net Banking (15+ banks), Mobile Wallets (PhonePe, Google Pay, Paytm, etc.), EMI plans
- Pricing in INR (₹) with discount support
- Role-based access: Student, Instructor, Admin
- JWT authentication with bcryptjs password hashing
- Course enrollment, progress tracking, certificates
- Reviews, ratings, wishlist
- Admin panel with user management, course moderation, analytics

### Architecture
- **Frontend**: React + Vite (`artifacts/edu-portal/`) at previewPath `/`
- **Backend**: Express API (`artifacts/api-server/`) at port 8080, serving `/api/*`
- **DB Schema**: `lib/db/src/schema/index.ts` — users, categories, courses, lessons, enrollments, reviews, quizzes, payments, wishlists, activity
- **API Client**: `lib/api-client-react/` — Orval-generated React Query hooks from OpenAPI spec at `lib/api-spec/openapi.yaml`

### Key Pages
- `/` — HomePage (hero, categories, featured courses, testimonials)
- `/courses` — CoursesPage (search, filter, pagination)
- `/courses/:id` — CourseDetailPage (overview, curriculum, reviews, enroll card)
- `/login`, `/signup` — Auth pages
- `/payment/:id` — PaymentPage (UPI, Card, Net Banking, Wallets, EMI)
- `/learn/:id` — LearningPage (video player, lesson sidebar, progress)
- `/dashboard` — Role-based: StudentDashboard / InstructorDashboard / AdminPanel
- `/wishlist` — WishlistPage
- `/admin` — AdminPanel (user management, course moderation, analytics)

### Demo Accounts (password: `password`)
- `admin@edupportal.com` — Admin
- `rajesh@edupportal.com` — Instructor
- `priya@edupportal.com` — Instructor
- `ankit@student.com` — Student (enrolled in 3 courses)
- `sneha@student.com` — Student

### Seeded Data
- 8 categories, 30 courses, 21 lessons (for courses 1, 4, 11), 6 reviews, 5 enrollments
- Course prices in INR from ₹0 (free) to ₹5,999 with discounts
