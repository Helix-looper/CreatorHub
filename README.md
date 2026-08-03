# CreatorHub 🚀

> **Production-grade Influencer Marketing SaaS Platform**

A full-stack platform connecting **Brands** and **Creators** for influencer marketing campaigns — with a complete wallet system, real-time notifications, and an admin dashboard.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue)](https://www.typescriptlang.org/)
[![NestJS](https://img.shields.io/badge/NestJS-11-red)](https://nestjs.com/)
[![Next.js](https://img.shields.io/badge/Next.js-15-black)](https://nextjs.org/)
[![Prisma](https://img.shields.io/badge/Prisma-6-teal)](https://prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue)](https://postgresql.org/)
[![Redis](https://img.shields.io/badge/Redis-7-red)](https://redis.io/)

---

## Architecture

```
CreatorHub/
├── apps/
│   ├── api/          ← NestJS 11 + Prisma + BullMQ
│   └── web/          ← Next.js 15 + shadcn/ui (Milestone 8)
├── packages/
│   └── types/        ← Shared TypeScript types (future)
├── docker-compose.yml
└── turbo.json
```

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js 15, React 19, TypeScript, Tailwind CSS, shadcn/ui, TanStack Query |
| **Backend** | NestJS 11, TypeScript, Passport, JWT |
| **Database** | PostgreSQL 16, Prisma ORM |
| **Cache / Queue** | Redis 7, BullMQ |
| **Auth** | JWT (access + refresh token rotation), Google OAuth |
| **Storage** | Cloudinary |
| **Email** | Resend |
| **Payments** | Stripe (test mode) via provider abstraction |
| **Real-time** | Socket.io |
| **Docs** | Swagger / OpenAPI |

---

## Quick Start

### Prerequisites
- Node.js 22+
- pnpm 10+
- PostgreSQL 16+ (or use Docker)
- Redis 7+ (or use Docker)

### 1. Clone & Install

```bash
git clone <repo-url> creatorhub
cd creatorhub
pnpm install
```

### 2. Start Infrastructure (Docker)

```bash
docker-compose up -d
```

### 3. Configure Environment

```bash
cp apps/api/.env.example apps/api/.env
# Edit apps/api/.env with your credentials
```

### 4. Run Database Migration

```bash
pnpm db:migrate
pnpm db:seed
```

### 5. Start Development Server

```bash
# API only
pnpm --filter api dev

# Full stack (when frontend is ready)
pnpm dev
```

API runs at: http://localhost:3001  
Swagger docs: http://localhost:3001/api/docs

---

## Demo Credentials (after seed)

| Role | Email | Password |
|---|---|---|
| Admin | admin@creatorhub.io | Admin@123456 |
| Brand | brand@example.com | Brand@123456 |
| Creator | creator@example.com | Creator@123456 |

---

## API Overview

All endpoints are versioned under `/api/v1/`.

| Module | Base Path |
|---|---|
| Auth | `/api/v1/auth` |
| Creator Profiles | `/api/v1/creator-profiles` |
| Brand Profiles | `/api/v1/brand-profiles` |
| Campaigns | `/api/v1/campaigns` |
| Applications | `/api/v1/campaigns/:id/applications` |
| Wallet | `/api/v1/wallet` |
| Withdrawals | `/api/v1/withdrawals` |
| Notifications | `/api/v1/notifications` |
| Analytics | `/api/v1/analytics` |
| Admin | `/api/v1/admin` |
| Uploads | `/api/v1/uploads` |

Full interactive docs at `/api/docs`.

---

## Database Schema

See [prisma/schema.prisma](apps/api/prisma/schema.prisma) for the full schema.

Key entities:
- `User` → `CreatorProfile` / `BrandProfile`
- `Campaign` → `CampaignApplication`
- `Wallet` → `Transaction` → `WithdrawalRequest`
- `Notification`, `AuditLog`, `RefreshToken`, `UploadedFile`

---

## Implementation Milestones

- [x] **M1** – Project Foundation (Turborepo, NestJS, Prisma, Redis, BullMQ)
- [ ] **M2** – Authentication (JWT, refresh tokens, Google OAuth, email verification)
- [ ] **M3** – User Profiles (Creator, Brand, file uploads)
- [ ] **M4** – Campaign System (full lifecycle + applications)
- [ ] **M5** – Wallet & Payments (Stripe provider abstraction)
- [ ] **M6** – Notifications (Socket.io real-time)
- [ ] **M7** – Analytics (Recharts dashboards)
- [ ] **M8** – Frontend (Next.js 15 full application)
- [ ] **M9** – Testing & Hardening
- [ ] **M10** – Documentation & Docker

---

## Security

- Helmet.js security headers
- CORS restricted to frontend origin
- Rate limiting (20 req/s burst, 100 req/min sustained)
- JWT access tokens (15 min) + HttpOnly cookie refresh tokens (7 days)
- Refresh token rotation + token family tracking
- bcryptjs password hashing (cost 12)
- Input validation via class-validator (whitelist mode)
- RBAC via @Roles() guard

---

## License

UNLICENSED — Portfolio project
