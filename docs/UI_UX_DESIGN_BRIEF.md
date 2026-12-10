# UI/UX Design Brief
## Community Multi-Service Super App Platform

### 1. Brand & Visual Identity
- **Design Language:** Blue-and-white modern Indian fintech super-app aesthetic (clean card hierarchy, crisp 1px borders, subtle elevation, high-contrast status pills, rupee `₹` tabular numerals).
- **Color Palette:**
  - Primary Fintech Blue: `#1D4ED8` (Royal Blue) / `#0F4C81` (Deep Trust Navy)
  - Accent Cyan/Teal: `#0284C7` & `#059669` (Verified / Success)
  - Warning Amber: `#D97706` (Pending KYC / Installment Due)
  - Danger Red: `#DC2626` (Failed / Overdue)
  - Surface & Canvas: `#FFFFFF` cards on `#F8FAFC` / `#F1F5F9` canvas, slate text `#0F172A` & `#475569`.
- **Typography:** `Inter` / `Plus Jakarta Sans` (Web Admin) and System Sans / `Inter` (React Native) with `tabular-nums` for `₹` amounts and IDs.

### 2. Mobile App Navigation & Screen Architecture (`apps/mobile`)
- **Bottom Navigation (5 Tabs):**
  1. `Home`: Welcome header, compact Digital Membership Card + status badge, Community switcher pill, Search bar, **My Services** (enrolled) vs **Explore Services** (all enabled categories), Promo banner carousel, Latest notifications, Recent transactions, Recommended services.
  2. `Communities`: My Communities, Discover Communities, Community Member Directory, Member-to-Member discovery cards.
  3. `Transactions`: Filterable payment history, ₹2,150 membership invoice, service receipts, ledger entries.
  4. `Notifications`: Unified inbox (In-App, SMS, WhatsApp, Email, Push status tags) + notification preferences.
  5. `Profile`: Full QR Digital Membership Card, KYC document upload & verification status, Google Account linking, Membership renewal, Support Tickets, Privacy & DPDP Consent settings.

### 3. Admin CRM/ERP Portal Layout (`apps/admin`)
- **Shell:** Fixed left sidebar with collapsible module groups, top search bar + active RBAC role badge + notification bell + admin profile menu.
- **Dashboard:** 4 KPI stat cards (Total Members, Total Revenue, Active Memberships, Pending KYC/Tickets), Income vs Payout trend & Service Revenue Distribution visualizations, Quick Actions rail, and Recent Reports/Transactions table with CSV export.
- **Responsive Design:** Desktop-first 12-column grid (1280px+) collapsing gracefully to tablet/mobile drawer navigation.
