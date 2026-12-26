# UnityCommunity Multi-Service Super App Platform

Full-stack monorepo implementing the **Community Membership & Regulated Multi-Service Platform** specification:
- **Backend API (`apps/backend`)**: NestJS + TypeScript + Prisma + PostgreSQL + BullMQ/Redis + Swagger (`/api/docs`)
- **Admin CRM/ERP Portal (`apps/admin`)**: React + Vite + TypeScript with 8-role RBAC and all 19 CRM/ERP modules
- **Mobile Super App (`apps/mobile`)**: React Native + Expo + TypeScript with 10-step onboarding, QR Digital Membership Card, 5 bottom tabs, and all 10 service verticals
- **Documentation (`docs/`)**: [PRD.md](docs/PRD.md), [TRD.md](docs/TRD.md), [UI_UX_DESIGN_BRIEF.md](docs/UI_UX_DESIGN_BRIEF.md)

---

## 1. Quick Setup & API Keys

1. Copy `.env.example` to `apps/backend/.env`:
   ```powershell
   Copy-Item .env.example apps\backend\.env
   ```
2. Update `apps/backend/.env` with your **PostgreSQL**, **Cashfree**, **Razorpay**, and **Google OAuth** credentials:
   - `DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/community_platform?schema=public"`
   - `GOOGLE_CLIENT_ID` & `GOOGLE_CLIENT_SECRET`
   - `CASHFREE_APP_ID`, `CASHFREE_SECRET_KEY`, `CASHFREE_WEBHOOK_SECRET`
   - `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
3. Install dependencies across all workspaces:
   ```powershell
   npm.cmd install
   ```

## 2. Database Migration & Seed (PostgreSQL)

Ensure PostgreSQL is running locally on port `5432`, then run:
```powershell
npm.cmd run prisma:generate
npm.cmd run prisma:migrate
npm.cmd run prisma:seed
```
Default seeded credentials:
- **Admin Portal Login**: `superadmin@unitycommunity.in` / `Admin@123`
- **Demo Member Mobile**: `+919876543210` (`MEM-2026-000101`)

## 3. Run the Applications

- **Backend API + Swagger Docs** (`http://localhost:4000/api/docs`):
  ```powershell
  npm.cmd run dev:backend
  ```
- **Admin CRM/ERP Web Portal** (`http://localhost:5173`):
  ```powershell
  npm.cmd run dev:admin
  ```
- **React Native Mobile App (Expo)**:
  ```powershell
  npm.cmd run dev:mobile
  ```
# meenakshi-community
# meenakshi-community
