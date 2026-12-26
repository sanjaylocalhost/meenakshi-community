# Product Requirements Document (PRD)
## Community Multi-Service Super App Platform

### 1. Project Overview
One unified platform connecting:
1. **Community Members**
2. **Multiple Communities** (regional, occupational, cultural, business, and residential communities)
3. **Multiple Financial & Non-Financial Services** (10 configurable verticals)
4. **Authorized Service Providers & Business Partners**
5. **Central Administration via Web CRM/ERP**

**Core Principle:** *Membership is the entry point. Services are the business ecosystem.*
A customer verifies their mobile number via OTP, completes basic registration, selects one or more communities, pays the **₹2,150** membership fee (via Cashfree or Razorpay), and receives an active membership (with a unique Membership ID and QR Digital Membership Card) only after **server-side payment webhook verification**. Community membership grants platform entry; access to regulated financial services requires separate service-level eligibility and KYC verification.

---

### 2. Business Objectives
- Standardize member onboarding across multiple communities under a single ₹2,150 membership model.
- Prevent duplicate accounts by enforcing **Mobile OTP verification prior to fee collection**, with optional Google OAuth account linking.
- Allow operations/product teams to **enable, disable, or configure services per community** from the Admin Portal without releasing a new mobile app build.
- Maintain strict regulatory separation, auditability, and double-entry financial ledger tracking across payments, chit funds, gold schemes, loans, pigmy collections, insurance, investments, BBPS/FASTag, e-commerce, and travel.

---

### 3. Target Customers & User Personas
1. **Community Member (Priya, 32, Small Business Owner):** Joins her local trade community, uses the digital membership card, pays monthly chit & gold scheme installments, and recharges utilities.
2. **Pigmy Collection Agent (Ramesh, 40, Field Agent):** Uses field collection workflows to record daily pigmy deposits and issue instant digital receipts.
3. **Community Admin (Suresh, 45, Association President):** Manages community directory, approves community-specific offers, and monitors member growth.
4. **Operations / Finance Admin (Ananya, 35, HQ Ops):** Verifies KYC documents, reconciles Cashfree/Razorpay webhooks, manages refunds, and toggles service availability.

---

### 4. Membership Registration & Fee Structure
- **Fee:** ₹2,150 one-time / annual registration fee (configurable via `membership_plans` and `app_settings`), with clear terms, refund policy, GST invoice generation, and regulatory disclosure.
- **Journey (11 Steps):**
  1. Welcome Screen (Login / Register)
  2. Mobile Number Verification (OTP with rate limiting)
  3. Basic Registration (Name, Email, DOB, Address)
  4. Community Selection (Single or multiple communities)
  5. Membership Fee Review (₹2,150 + Terms & Refund Policy)
  6. Payment Gateway Selection (Cashfree or Razorpay)
  7. Backend Webhook Verification (Idempotent order + signature verification)
  8. Membership Activation (Unique Membership ID `MEM-YYYY-XXXXXX` + QR Digital Card)
  9. Google Authentication Linking (Link Google account to verified profile)
  10. Complete Profile & KYC (Aadhaar/PAN/Address documents uploaded to encrypted storage)
  11. Super App Dashboard ("My Services" vs "Available Services")

---

### 5. Service Categories (Multi-Service Module)
All 10 services are dynamically toggleable globally and per community via Admin CRM/ERP:
1. **E-commerce:** Product catalogue, shopping cart, orders, payments, delivery tracking, returns & refunds.
2. **Chit Funds:** Chit group enrollment, installment payments, auction details, bid requests, digital passbook & receipts.
3. **Gold Chits & Gold Savings:** Gold scheme enrollment, installments, payment history, maturity details, gold redemption & digital passbook.
4. **Loans:** Loan applications, eligibility checks, document submission, approval status, EMI schedule & repayment tracking.
5. **Pigmy Savings:** Daily collections, assigned agent details, deposit history, passbook & balance tracking.
6. **Insurance:** Insurance products, quotations, policy applications, renewals & claim assistance.
7. **Investments:** Eligible investment products, portfolio overview, transaction history & statements.
8. **Recharge & Utility Payments:** Mobile recharge, DTH, electricity bills & BBPS utility payments.
9. **FASTag:** Vehicle linking, FASTag balance recharge & transaction history.
10. **Travel Schemes:** Travel packages, installment plans, bookings, payment history & booking status.

---

### 6. Functional & Non-Functional Requirements
- **FR-1:** Mobile OTP verification must complete before creating a ₹2,150 membership payment order.
- **FR-2:** Membership activation must NEVER rely solely on frontend gateway callbacks; it requires verified Cashfree/Razorpay backend webhooks with idempotency keys.
- **FR-3:** Admin Portal enforces 8-role RBAC (`Super Admin`, `Operations Admin`, `Community Admin`, `Finance Admin`, `Service Manager`, `Customer Support`, `Agent`, `Auditor`).
- **FR-4:** Regulated financial services (Chit Funds, Loans, Insurance, Investments, Gold) enforce KYC + service-specific eligibility gating independent of membership status.
- **NFR-1 Security:** Rate-limited OTPs, encrypted KYC storage (S3 SSE / AES-256), JWT short-lived access tokens + refresh rotation, HMAC webhook verification, full audit logs.
- **NFR-2 Reliability:** Asynchronous notification dispatch (SMS, WhatsApp, Email, Push, In-App) via Redis + BullMQ with delivery logs.
- **NFR-3 Compliance:** DPDP Act consent & data deletion workflows; Chit Funds Act, RBI, IRDAI, SEBI, BBPS partner-backed compliance boundaries.

---

### 7. MVP Scope vs Future Enhancements
- **MVP Scope (Implemented in Monorepo):** Core Membership & ₹2,150 payment flow (Cashfree + Razorpay adapters + webhooks), OTP + Google OAuth, Digital QR Card, Community Directory, 8-role Admin CRM/ERP with all 19 modules, Dynamic Service Toggles, full schema & interactive workflows for all 10 services, multi-channel notification engine, and Ledger/Invoice generation.
- **Future Enhancements:** Live NBFC/Bank LOS API integrations, automated Chit e-auction live WebSockets, biometric passkey auth, multilingual regional Indian UI (Hindi, Kannada, Tamil, Telugu, Marathi).
