export type AdminRoleCode =
  | 'SUPER_ADMIN'
  | 'OPERATIONS_ADMIN'
  | 'COMMUNITY_ADMIN'
  | 'FINANCE_ADMIN'
  | 'SERVICE_MANAGER'
  | 'CUSTOMER_SUPPORT'
  | 'AGENT'
  | 'AUDITOR';

export type AdminModuleKey =
  | 'dashboard'
  | 'communities'
  | 'members'
  | 'memberships'
  | 'services'
  | 'chits'
  | 'gold'
  | 'loans'
  | 'pigmy'
  | 'insurance'
  | 'ecommerce'
  | 'recharge'
  | 'travel'
  | 'payments'
  | 'notifications'
  | 'advertisements'
  | 'reports'
  | 'support'
  | 'roles';

export const ADMIN_ROLES: Array<{ code: AdminRoleCode; name: string; access: string }> = [
  { code: 'SUPER_ADMIN', name: 'Super Admin', access: 'Full platform control' },
  { code: 'OPERATIONS_ADMIN', name: 'Operations Admin', access: 'Membership and operations' },
  { code: 'COMMUNITY_ADMIN', name: 'Community Admin', access: 'Assigned community management' },
  { code: 'FINANCE_ADMIN', name: 'Finance Admin', access: 'Payments, refunds and reconciliation' },
  { code: 'SERVICE_MANAGER', name: 'Service Manager', access: 'Assigned service management' },
  { code: 'CUSTOMER_SUPPORT', name: 'Customer Support', access: 'Customer queries and tickets' },
  { code: 'AGENT', name: 'Agent', access: 'Assigned collection and service activities' },
  { code: 'AUDITOR', name: 'Auditor', access: 'Read-only reports and audit logs' },
];

export const ROLE_ALLOWED_MODULES: Record<AdminRoleCode, AdminModuleKey[]> = {
  SUPER_ADMIN: [
    'dashboard', 'communities', 'members', 'memberships', 'services', 'chits', 'gold',
    'loans', 'pigmy', 'insurance', 'ecommerce', 'recharge', 'travel', 'payments',
    'notifications', 'advertisements', 'reports', 'support', 'roles',
  ],
  OPERATIONS_ADMIN: ['dashboard', 'communities', 'members', 'memberships', 'services', 'notifications', 'advertisements', 'reports', 'support'],
  COMMUNITY_ADMIN: ['dashboard', 'communities', 'members', 'services', 'notifications', 'advertisements', 'reports'],
  FINANCE_ADMIN: ['dashboard', 'memberships', 'loans', 'pigmy', 'payments', 'reports', 'roles'],
  SERVICE_MANAGER: ['dashboard', 'services', 'chits', 'gold', 'loans', 'insurance', 'ecommerce', 'recharge', 'travel', 'reports'],
  CUSTOMER_SUPPORT: ['dashboard', 'members', 'memberships', 'support'],
  AGENT: ['dashboard', 'pigmy', 'members', 'chits'],
  AUDITOR: ['dashboard', 'members', 'memberships', 'payments', 'reports', 'roles'],
};

export interface ServiceItem {
  id: string;
  slug: string;
  name: string;
  partner: string;
  requiresKyc: boolean;
  enabled: boolean;
  enrolledCount: number;
  regulatoryNote: string;
}

export interface CommunityItem {
  id: string;
  code: string;
  name: string;
  category: string;
  locality: string;
  city: string;
  pincode: string;
  isFreeRegistration: boolean;
  membersCount: number;
  status: 'ACTIVE' | 'PENDING_APPROVAL' | 'SUSPENDED';
}

export interface MemberItem {
  id: string;
  fullName: string;
  mobile: string;
  email: string;
  community: string;
  membershipNo: string;
  referralCode: string;
  bonusPoints: number;
  membershipStatus: 'ACTIVE' | 'PENDING_PAYMENT' | 'EXPIRED';
  kycStatus: 'VERIFIED' | 'PENDING' | 'NOT_SUBMITTED' | 'REJECTED';
  joinedAt: string;
}

export interface PaymentItem {
  id: string;
  orderNumber: string;
  memberName: string;
  purpose: string;
  gateway: 'CASHFREE' | 'RAZORPAY';
  amount: number;
  status: 'SUCCESS' | 'PENDING' | 'PROCESSING' | 'FAILED' | 'REFUNDED';
  invoiceNo: string;
  createdAt: string;
}

export interface SupportTicketItem {
  id: string;
  ticketNo: string;
  memberName: string;
  category: string;
  subject: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
}

export const INITIAL_SERVICES: ServiceItem[] = [
  { id: 's1', slug: 'ecommerce', name: 'E-commerce Marketplace', partner: 'Meenakshi Mart Fulfillment', requiresKyc: false, enabled: true, enrolledCount: 4120, regulatoryNote: 'Consumer GST & return rules' },
  { id: 's2', slug: 'chits', name: 'Chit Funds', partner: 'Shree Lakshmi Registered Chits', requiresKyc: true, enabled: true, enrolledCount: 1840, regulatoryNote: 'State Chit Funds Act compliant' },
  { id: 's3', slug: 'gold', name: 'Gold Chits & Gold Savings', partner: 'Swarna Heritage Bullion', requiresKyc: true, enabled: true, enrolledCount: 2390, regulatoryNote: '22K 916 hallmark bullion partner' },
  { id: 's4', slug: 'loans', name: 'Loans & Credit', partner: 'Partner RBI-Registered NBFCs', requiresKyc: true, enabled: true, enrolledCount: 980, regulatoryNote: 'RBI lending partner eligibility' },
  { id: 's5', slug: 'pigmy', name: 'Pigmy Daily Savings', partner: 'Co-operative Credit Society', requiresKyc: true, enabled: true, enrolledCount: 3150, regulatoryNote: 'Agent verified daily receipts' },
  { id: 's6', slug: 'insurance', name: 'Insurance', partner: 'Authorized IRDAI Corporate Agent', requiresKyc: true, enabled: true, enrolledCount: 2110, regulatoryNote: 'IRDAI distribution framework' },
  { id: 's7', slug: 'investments', name: 'Investments', partner: 'SEBI-Registered RIA Partner', requiresKyc: true, enabled: true, enrolledCount: 1290, regulatoryNote: 'SEBI regulated mutual funds/FDs' },
  { id: 's8', slug: 'recharge', name: 'Recharge & Utility Bills', partner: 'NPCI BBPS Operating Unit', requiresKyc: false, enabled: true, enrolledCount: 6840, regulatoryNote: 'BBPS instant bill settlement' },
  { id: 's9', slug: 'fastag', name: 'FASTag Recharge', partner: 'NETC FASTag Partner', requiresKyc: false, enabled: true, enrolledCount: 2640, regulatoryNote: 'NETC issuer bank integration' },
  { id: 's10', slug: 'travel', name: 'Travel Schemes', partner: 'Meenakshi Holidays & Travels', requiresKyc: false, enabled: true, enrolledCount: 740, regulatoryNote: 'Installment tour plans' },
];

export const INITIAL_COMMUNITIES: CommunityItem[] = [
  { id: 'c1', code: 'BLR-MERCHANTS', name: 'Bengaluru Merchants & Traders Guild', category: 'TRADE', locality: 'Chickpet & Jayanagar', city: 'Bengaluru', pincode: '560002', isFreeRegistration: true, membersCount: 4820, status: 'ACTIVE' },
  { id: 'c2', code: 'KA-AGRI-COOP', name: 'Karnataka Agri & Dairy Community', category: 'REGIONAL', locality: 'Vijayanagar & Mandya', city: 'Mysuru', pincode: '570017', isFreeRegistration: true, membersCount: 3410, status: 'ACTIVE' },
  { id: 'c3', code: 'SOUTH-TECH-GUILD', name: 'South India Tech & Freelancers Network', category: 'PROFESSIONAL', locality: 'HITEC City', city: 'Hyderabad', pincode: '500081', isFreeRegistration: true, membersCount: 2790, status: 'ACTIVE' },
  { id: 'c4', code: 'HERITAGE-RWA', name: 'Heritage Residency Welfare Association', category: 'RESIDENTIAL', locality: 'Adyar', city: 'Chennai', pincode: '600020', isFreeRegistration: true, membersCount: 1438, status: 'PENDING_APPROVAL' },
];

export const INITIAL_MEMBERS: MemberItem[] = [
  { id: 'm1', fullName: 'Priya Sharma', mobile: '+91 98765 43210', email: 'priya.sharma@example.in', community: 'Bengaluru Merchants & Traders Guild', membershipNo: 'MEM-2026-000101', referralCode: 'UC-PRIYA-101', bonusPoints: 500, membershipStatus: 'ACTIVE', kycStatus: 'VERIFIED', joinedAt: '2026-11-18' },
  { id: 'm2', fullName: 'Karthik Gowda', mobile: '+91 99887 76655', email: 'karthik.g@example.in', community: 'Karnataka Agri & Dairy Community', membershipNo: 'MEM-2026-000102', referralCode: 'UC-KARTH-204', bonusPoints: 350, membershipStatus: 'ACTIVE', kycStatus: 'PENDING', joinedAt: '2026-12-01' },
  { id: 'm3', fullName: 'Meenakshi Iyer', mobile: '+91 97401 22334', email: 'meenakshi@example.in', community: 'South India Tech & Freelancers Network', membershipNo: '—', referralCode: 'UC-MEENA-309', bonusPoints: 200, membershipStatus: 'PENDING_PAYMENT', kycStatus: 'NOT_SUBMITTED', joinedAt: '2026-12-04' },
  { id: 'm4', fullName: 'Abdul Rahman', mobile: '+91 98450 11223', email: 'rahman.traders@example.in', community: 'Bengaluru Merchants & Traders Guild', membershipNo: 'MEM-2026-000104', referralCode: 'UC-ABDUL-412', bonusPoints: 650, membershipStatus: 'ACTIVE', kycStatus: 'VERIFIED', joinedAt: '2026-10-22' },
];

export const INITIAL_PAYMENTS: PaymentItem[] = [
  { id: 'p1', orderNumber: 'ORD-1733391001', memberName: 'Priya Sharma', purpose: 'MEMBERSHIP_FEE', gateway: 'RAZORPAY', amount: 2150, status: 'SUCCESS', invoiceNo: 'INV-2026-881201', createdAt: '2026-12-04 10:15' },
  { id: 'p2', orderNumber: 'ORD-1733391042', memberName: 'Karthik Gowda', purpose: 'CHIT_INSTALLMENT', gateway: 'CASHFREE', amount: 5000, status: 'SUCCESS', invoiceNo: 'INV-2026-881202', createdAt: '2026-12-04 11:40' },
  { id: 'p3', orderNumber: 'ORD-1733391099', memberName: 'Meenakshi Iyer', purpose: 'MEMBERSHIP_FEE', gateway: 'CASHFREE', amount: 2150, status: 'PENDING', invoiceNo: '—', createdAt: '2026-12-05 09:12' },
  { id: 'p4', orderNumber: 'ORD-1733391150', memberName: 'Abdul Rahman', purpose: 'GOLD_INSTALLMENT', gateway: 'RAZORPAY', amount: 5000, status: 'SUCCESS', invoiceNo: 'INV-2026-881203', createdAt: '2026-12-05 12:05' },
];

export const INITIAL_TICKETS: SupportTicketItem[] = [
  { id: 't1', ticketNo: 'TKT-409112', memberName: 'Karthik Gowda', category: 'KYC Verification', subject: 'PAN upload review pending > 24h', priority: 'HIGH', status: 'OPEN' },
  { id: 't2', ticketNo: 'TKT-409118', memberName: 'Abdul Rahman', category: 'Chit Auction', subject: 'Requesting bid confirmation receipt', priority: 'MEDIUM', status: 'IN_PROGRESS' },
];

export const formatInr = (val: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);
