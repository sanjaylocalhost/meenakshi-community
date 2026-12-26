import { PrismaClient, NotificationChannel } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Community Super App database...');

  // 1. RBAC Roles & Permissions
  const rolesData = [
    { code: 'SUPER_ADMIN', name: 'Super Admin', description: 'Full platform control' },
    { code: 'OPERATIONS_ADMIN', name: 'Operations Admin', description: 'Membership and operations' },
    { code: 'COMMUNITY_ADMIN', name: 'Community Admin', description: 'Assigned community management' },
    { code: 'FINANCE_ADMIN', name: 'Finance Admin', description: 'Payments, refunds and reconciliation' },
    { code: 'SERVICE_MANAGER', name: 'Service Manager', description: 'Assigned service management' },
    { code: 'CUSTOMER_SUPPORT', name: 'Customer Support', description: 'Customer queries and tickets' },
    { code: 'AGENT', name: 'Agent', description: 'Assigned collection and service activities' },
    { code: 'AUDITOR', name: 'Auditor', description: 'Read-only reports and audit logs' },
  ];

  for (const r of rolesData) {
    await prisma.role.upsert({
      where: { code: r.code },
      update: { name: r.name, description: r.description },
      create: r,
    });
  }

  const permissionsData = [
    { code: 'dashboard:read', module: 'dashboard', description: 'View ERP dashboard' },
    { code: 'communities:write', module: 'communities', description: 'Create and edit communities' },
    { code: 'members:read', module: 'members', description: 'View member profiles' },
    { code: 'kyc:approve', module: 'members', description: 'Approve or reject member KYC' },
    { code: 'memberships:manage', module: 'memberships', description: 'Activate/renew memberships' },
    { code: 'services:toggle', module: 'services', description: 'Enable or disable services' },
    { code: 'payments:reconcile', module: 'payments', description: 'View and reconcile payments & refunds' },
    { code: 'notifications:send', module: 'notifications', description: 'Send notification campaigns' },
    { code: 'support:resolve', module: 'support', description: 'Resolve support tickets' },
    { code: 'pigmy:collect', module: 'pigmy', description: 'Record field pigmy collections' },
    { code: 'audit:read', module: 'audit', description: 'Read audit logs and reports' },
    { code: 'admin:manage', module: 'admin', description: 'Manage admin users and roles' },
  ];

  for (const p of permissionsData) {
    await prisma.permission.upsert({
      where: { code: p.code },
      update: p,
      create: p,
    });
  }

  const superAdminRole = await prisma.role.findUniqueOrThrow({ where: { code: 'SUPER_ADMIN' } });
  const allPerms = await prisma.permission.findMany();
  for (const p of allPerms) {
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: superAdminRole.id, permissionId: p.id } },
      update: {},
      create: { roleId: superAdminRole.id, permissionId: p.id },
    });
  }

  const adminPasswordHash = await bcrypt.hash('Admin@123', 10);
  await prisma.adminUser.upsert({
    where: { email: 'superadmin@unitycommunity.in' },
    update: {},
    create: {
      email: 'superadmin@unitycommunity.in',
      passwordHash: adminPasswordHash,
      fullName: 'Chandrashekar',
      mobile: '+919900000001',
      roleId: superAdminRole.id,
    },
  });

  // 2. Membership Plan (₹2,150)
  const standardPlan = await prisma.membershipPlan.upsert({
    where: { code: 'ANNUAL_STANDARD' },
    update: { feeAmount: 2150 },
    create: {
      code: 'ANNUAL_STANDARD',
      name: 'Meenakshi Community Annual Membership',
      description: 'Platform entry membership across selected communities with QR digital card.',
      feeAmount: 2150.0,
      currency: 'INR',
      durationDays: 365,
      termsUrl: 'https://unitycommunity.in/legal/membership-terms',
      refundPolicy: 'Membership fee of ₹2,150 (incl. taxes) is refundable within 7 days if no partner service has been availed.',
      isActive: true,
    },
  });

  // 3. Communities with Locality & Free Registration flag
  const communitiesSeed = [
    {
      code: 'BLR-MERCHANTS',
      name: 'Bengaluru Merchants & Traders Guild',
      description: 'Retailers, wholesalers, and MSME entrepreneurs across Bengaluru.',
      category: 'TRADE',
      locality: 'Chickpet & Jayanagar',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560002',
      isFreeRegistration: true,
    },
    {
      code: 'KA-AGRI-COOP',
      name: 'Karnataka Agri & Dairy Community',
      description: 'Farmers, dairy cooperatives, and rural agri-entrepreneurs.',
      category: 'REGIONAL',
      locality: 'Vijayanagar & Mandya Belt',
      city: 'Mysuru',
      state: 'Karnataka',
      pincode: '570017',
      isFreeRegistration: true,
    },
    {
      code: 'SOUTH-TECH-GUILD',
      name: 'South India Tech & Freelancers Network',
      description: 'Software engineers, designers, and independent consultants.',
      category: 'PROFESSIONAL',
      locality: 'HITEC City & Madhapur',
      city: 'Hyderabad',
      state: 'Telangana',
      pincode: '500081',
      isFreeRegistration: true,
    },
    {
      code: 'HERITAGE-RWA',
      name: 'Heritage Residency Welfare Association',
      description: 'Residential welfare community for families and senior citizens.',
      category: 'RESIDENTIAL',
      locality: 'Adyar & Besant Nagar',
      city: 'Chennai',
      state: 'Tamil Nadu',
      pincode: '600020',
      isFreeRegistration: true,
    },
  ];

  const communities = [];
  for (const c of communitiesSeed) {
    const record = await prisma.community.upsert({
      where: { code: c.code },
      update: c,
      create: c,
    });
    communities.push(record);
  }

  // 4. All 10 Service Categories & Services
  const servicesSeed = [
    { slug: 'ecommerce', name: 'E-commerce Marketplace', description: 'Product catalogue, cart, orders & delivery tracking.', icon: 'shopping-bag', requiresKyc: false, partnerName: 'Meenakshi Mart Fulfillment', regulatoryNote: 'Consumer GST & return terms apply.' },
    { slug: 'chits', name: 'Chit Funds', description: 'Chit group enrollment, auctions, bids & digital passbook.', icon: 'users-coin', requiresKyc: true, partnerName: 'Shree Lakshmi Registered Chits Pvt Ltd', regulatoryNote: 'State Chit Funds Act compliant.' },
    { slug: 'gold', name: 'Gold Chits & Gold Savings', description: 'Monthly 22K gold savings schemes & redemption.', icon: 'gem', requiresKyc: true, partnerName: 'Swarna Heritage Bullion Partners', regulatoryNote: '22K 916 hallmark bullion partner.' },
    { slug: 'loans', name: 'Loans & Credit', description: 'Personal, business & micro loans with EMI schedules.', icon: 'landmark', requiresKyc: true, partnerName: 'Partner RBI-Registered NBFCs', regulatoryNote: 'Subject to RBI lending partner eligibility & KYC.' },
    { slug: 'pigmy', name: 'Pigmy Daily Savings', description: 'Agent-assisted daily micro-collections & passbook.', icon: 'piggy-bank', requiresKyc: true, partnerName: 'Partner Co-operative Credit Society', regulatoryNote: 'Daily collections verified via receipt ID.' },
    { slug: 'insurance', name: 'Insurance', description: 'Health, life, motor & shop insurance quotes & claims.', icon: 'shield-check', requiresKyc: true, partnerName: 'Authorized IRDAI Corporate Agent', regulatoryNote: 'Distributed under IRDAI corporate agency norms.' },
    { slug: 'investments', name: 'Investments', description: 'Mutual fund SIPs, fixed deposits & statements.', icon: 'trending-up', requiresKyc: true, partnerName: 'SEBI-Registered RIA / MFD Partner', regulatoryNote: 'Mutual fund investments are subject to market risks.' },
    { slug: 'recharge', name: 'Recharge & Utility Bills', description: 'Mobile, DTH, electricity, water & gas bills via BBPS.', icon: 'zap', requiresKyc: false, partnerName: 'Authorized BBPS Operating Unit', regulatoryNote: 'Powered by NPCI Bharat BillPay.' },
    { slug: 'fastag', name: 'FASTag Recharge', description: 'Vehicle linking, instant top-up & toll history.', icon: 'car', requiresKyc: false, partnerName: 'NETC FASTag Partner', regulatoryNote: 'Supports major NETC issuer banks.' },
    { slug: 'travel', name: 'Travel Schemes', description: 'Group tours, pilgrimage & installment travel plans.', icon: 'plane', requiresKyc: false, partnerName: 'Meenakshi Holidays & Travels', regulatoryNote: 'Flexible installment booking.' },
  ];

  for (let i = 0; i < servicesSeed.length; i++) {
    const s = servicesSeed[i];
    const cat = await prisma.serviceCategory.upsert({
      where: { slug: s.slug },
      update: { name: s.name, description: s.description, icon: s.icon, sortOrder: i + 1 },
      create: { slug: s.slug, name: s.name, description: s.description, icon: s.icon, sortOrder: i + 1 },
    });

    const svc = await prisma.service.upsert({
      where: { slug: s.slug },
      update: { name: s.name, description: s.description, requiresKyc: s.requiresKyc, partnerName: s.partnerName, regulatoryNote: s.regulatoryNote },
      create: { categoryId: cat.id, slug: s.slug, name: s.name, description: s.description, requiresKyc: s.requiresKyc, requiresMembership: true, isGloballyEnabled: true, partnerName: s.partnerName, regulatoryNote: s.regulatoryNote },
    });

    for (const comm of communities) {
      await prisma.communityService.upsert({
        where: { communityId_serviceId: { communityId: comm.id, serviceId: svc.id } },
        update: {},
        create: { communityId: comm.id, serviceId: svc.id, isEnabled: true },
      });
    }
  }

  // 5. Catalog Seed Data
  const products = [
    { sku: 'PRD-1001', name: 'POS Thermal Billing Printer', category: 'Business Hardware', price: 2499, stock: 45, description: 'Bluetooth 58mm thermal receipt printer for shopkeepers.' },
    { sku: 'PRD-1002', name: 'Organic Turmeric & Spice Pack (5kg)', category: 'Community Produce', price: 1150, stock: 120, description: 'Direct from Karnataka Agri Co-op farms.' },
    { sku: 'PRD-1003', name: '24K Gold-Plated Membership Plaque', category: 'Merchandise', price: 799, stock: 80, description: 'Display stand for verified guild merchants.' },
  ];
  for (const p of products) {
    await prisma.ecommerceProduct.upsert({ where: { sku: p.sku }, update: p, create: p });
  }

  await prisma.chitGroup.upsert({
    where: { groupCode: 'CHIT-BLR-1L' },
    update: {},
    create: { groupCode: 'CHIT-BLR-1L', name: 'Bengaluru Silver Chit ₹1,00,000', chitValue: 100000, monthlyInstallment: 5000, durationMonths: 20, maxMembers: 20, nextAuctionDate: new Date(Date.now() + 7 * 86400000), status: 'OPEN' },
  });

  await prisma.goldScheme.upsert({
    where: { schemeCode: 'GOLD-11M-5K' },
    update: {},
    create: { schemeCode: 'GOLD-11M-5K', name: 'Swarna 11+1 Month Gold Plan', monthlyAmount: 5000, durationMonths: 11, bonusPercent: 8.5, purity: '22K 916' },
  });

  await prisma.travelPackage.upsert({
    where: { packageCode: 'TRV-KASHI-26' },
    update: {},
    create: { packageCode: 'TRV-KASHI-26', title: 'Kashi & Ayodhya Heritage Group Tour', destination: 'Varanasi & Ayodhya', durationDays: 6, pricePerPerson: 24500, installmentPlan: true },
  });

  const templates = [
    { code: 'WELCOME_USER', channel: NotificationChannel.IN_APP, subject: 'Welcome to Meenakshi Community', body: 'Welcome! Complete KYC and explore communities.' },
    { code: 'MEMBERSHIP_ACTIVATED', channel: NotificationChannel.WHATSAPP, subject: 'Membership Activated', body: 'Your membership {{membershipNumber}} is now ACTIVE.' },
    { code: 'PAYMENT_RECEIPT', channel: NotificationChannel.EMAIL, subject: 'Payment Receipt ₹{{amount}}', body: 'Receipt {{invoiceNumber}} generated.' },
  ];
  for (const t of templates) {
    await prisma.notificationTemplate.upsert({ where: { code: t.code }, update: t, create: t });
  }

  await prisma.appSetting.upsert({
    where: { key: 'membership_fee_inr' },
    update: {},
    create: { key: 'membership_fee_inr', value: { amount: 2150, gstIncluded: true }, description: 'Standard platform membership registration fee in INR' },
  });

  // 6. Demo Verified Member (+919876543210) with Referral Code & Bonus Points
  const demoUser = await prisma.user.upsert({
    where: { mobile: '+919876543210' },
    update: { referralCode: 'UC-PRIYA-101', bonusPoints: 500 },
    create: {
      mobile: '+919876543210',
      isMobileVerified: true,
      email: 'priya.sharma@example.in',
      isEmailVerified: true,
      referralCode: 'UC-PRIYA-101',
      bonusPoints: 500,
      status: 'ACTIVE',
      kycStatus: 'VERIFIED',
      dpdpConsentGiven: true,
      dpdpConsentAt: new Date(),
    },
  });

  await prisma.userProfile.upsert({
    where: { userId: demoUser.id },
    update: {},
    create: {
      userId: demoUser.id,
      fullName: 'Priya Sharma',
      occupation: 'Boutique & Textile Merchant',
      panMasked: 'ABCPS****F',
      aadhaarLast4: '4821',
      isDirectoryOpen: true,
      bio: 'Owner of Sharma Handlooms, active Bengaluru guild member.',
    },
  });

  await prisma.communityMember.upsert({
    where: { communityId_userId: { communityId: communities[0].id, userId: demoUser.id } },
    update: {},
    create: { communityId: communities[0].id, userId: demoUser.id, role: 'MEMBER' },
  });

  const existingLoyalty = await prisma.loyaltyTransaction.count({ where: { userId: demoUser.id } });
  if (existingLoyalty === 0) {
    await prisma.loyaltyTransaction.create({
      data: {
        userId: demoUser.id,
        type: 'EARN',
        source: 'WELCOME_BONUS',
        points: 500,
        description: 'Welcome Loyalty Bonus Points',
      },
    });
  }

  const existingMem = await prisma.membership.findFirst({ where: { userId: demoUser.id } });
  if (!existingMem) {
    const validUntil = new Date(Date.now() + 365 * 86400000);
    const membership = await prisma.membership.create({
      data: {
        userId: demoUser.id,
        planId: standardPlan.id,
        membershipNumber: 'MEM-2026-000101',
        status: 'ACTIVE',
        activatedAt: new Date(),
        expiresAt: validUntil,
      },
    });

    await prisma.membershipCard.create({
      data: {
        membershipId: membership.id,
        userId: demoUser.id,
        cardNumber: 'UC-2026-000101',
        qrPayload: JSON.stringify({ membershipNumber: 'MEM-2026-000101', userId: demoUser.id, tier: 'STANDARD' }),
        validUntil,
      },
    });
  }

  console.log('Seed completed successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
