# Technical Requirements Document (TRD)
## Community Multi-Service Super App Platform

### 1. System Architecture
```
[React Native + Expo Mobile App]       [React + Vite + TS Admin CRM/ERP]
               |                                      |
               +------------------+-------------------+
                                  | HTTPS / REST (JWT + RBAC)
                                  v
                     [NestJS + TypeScript Backend API]
                       /       |          |         \
                      v        v          v          v
               [PostgreSQL] [Redis]   [AWS S3]  [External Gateways]
                (Prisma)   (BullMQ)   (KYC/PDF)  (Cashfree, Razorpay,
                                                  SMS/WA/SES/FCM/Google)
```

### 2. Technology Stack
| Layer | Technology | Rationale |
|---|---|---|
| Mobile App | React Native + Expo + TypeScript | Single iOS & Android codebase |
| Admin Portal | React 19 + Vite + TypeScript | Fast SPA for 19 CRM/ERP modules |
| Backend API | Node.js + NestJS + TypeScript | Modular architecture, DI, Guards, Swagger |
| Database & ORM | PostgreSQL + Prisma | Strong ACID guarantees for financial ledger |
| Cache & Queue | Redis + BullMQ | OTP throttling, async notification jobs |
| Authentication | Mobile OTP + Google OAuth 2.0 + JWT | Duplicate-free identity linking |
| Payments | Cashfree + Razorpay Unified Service | Dual-gateway resilience & webhook verification |
| Storage | AWS S3 (Presigned URLs + SSE) | Encrypted KYC docs & invoice PDFs |
| API Docs | Swagger / OpenAPI (`/api/docs`) | Auto-generated typed API contracts |

### 3. Backend Module Architecture (`apps/backend/src`)
- `modules/auth` — OTP request/verify, Google OAuth token verification, JWT issuance & refresh
- `modules/users` — User accounts, profiles, addresses, KYC documents, DPDP consent
- `modules/members` — Member directory, member-to-member discovery, privacy visibility
- `modules/communities` — Community CRUD, approvals, community membership, community-specific service mapping
- `modules/memberships` — Membership plans (₹2,150), unique ID generation, QR digital cards, renewals
- `modules/payments` — Unified PaymentService (`CashfreeProvider`, `RazorpayProvider`), idempotent webhooks, refunds, `financial_ledger`, `invoices`
- `modules/notifications` — Templates, user preferences, campaigns, delivery logs across SMS/WhatsApp/Email/Push/In-App
- `modules/services` — Global & per-community service toggles, eligibility checks, "My Services", `service_applications`
- `modules/ecommerce`, `chits`, `gold-schemes`, `loans`, `pigmy`, `insurance`, `investments`, `recharge`, `fastag`, `travel` — Dedicated domain modules for all 10 service verticals
- `modules/advertisements`, `support`, `reports`, `admin` — Banners, support ticketing, analytics/exports, RBAC & audit logging

### 4. Payment Webhook Verification & Idempotency Flow
1. Client initiates `POST /api/v1/payments/orders` for a `MembershipPlan` (₹2,150) or service installment.
2. Backend creates `payment_orders` row with unique `idempotencyKey` and calls Cashfree or Razorpay order API.
3. Gateway returns payment session / order ID to mobile/web client.
4. Gateway sends async webhook to `POST /api/v1/payments/webhooks/cashfree` or `/razorpay`.
5. Backend verifies raw-body HMAC signature (`x-webhook-signature` for Cashfree, `x-razorpay-signature` for Razorpay) and logs raw payload in `payment_webhooks`.
6. Inside a **Prisma `$transaction`**:
   - Locks/checks `payment_orders` status to guarantee idempotency (ignores already-`SUCCESS` orders).
   - Updates `payment_transactions` -> `SUCCESS`.
   - Activates `memberships` & generates `membership_cards` (`MEM-YYYY-XXXXXX`).
   - Appends balanced debit/credit rows to `financial_ledger` and generates `invoices` record.
   - Enqueues `MEMBERSHIP_ACTIVATED` notification job to BullMQ.

### 5. Security & Compliance Controls
- **OTP Rate Limiting:** Max 5 OTP requests per mobile/hour, 5-minute expiry, hashed OTP storage.
- **RBAC Guard & Permissions Decorator:** `@Roles(...)` / `@RequirePermission(...)` enforced on all Admin CRM/ERP routes.
- **Audit Trails:** Every admin mutation, KYC status change, refund, and role change records an immutable `audit_logs` entry.
- **Regulatory Isolation:** `ServiceEligibilityService` checks `kycStatus === 'VERIFIED'` and service-specific disclosures before allowing Chit, Loan, Insurance, Investment, or Gold enrollment.
