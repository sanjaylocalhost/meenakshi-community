import { MobileService } from '../../shared/types';

export const INITIAL_SERVICES: MobileService[] = [
  { slug: 'chits', name: 'Chit Funds', shortDesc: 'Groups, auctions, bids & passbook', partner: 'Shree Lakshmi Chits', requiresKyc: true, enrolled: true, badge: 'CH', tag: 'Offers', regulatoryNote: 'State Chit Funds Act compliant' },
  { slug: 'insurance', name: 'Insure', shortDesc: 'Health, life, motor & claims', partner: 'IRDAI Corp Agent', requiresKyc: true, enrolled: false, badge: 'IN', tag: 'KYC', regulatoryNote: 'IRDAI regulated distribution' },
  { slug: 'loans', name: 'Loans', shortDesc: 'Personal, business & EMI tracker', partner: 'Partner NBFC', requiresKyc: true, enrolled: false, badge: 'LN', tag: 'Cashback', regulatoryNote: 'RBI lending partner KYC required' },
  { slug: 'gold', name: 'Gold Savings', shortDesc: '22K monthly schemes & redemption', partner: 'Swarna Bullion', requiresKyc: true, enrolled: true, badge: 'AU', tag: 'Offers', regulatoryNote: '22K 916 hallmark partner' },
  { slug: 'investments', name: 'Invest', shortDesc: 'Mutual fund SIPs & fixed deposits', partner: 'SEBI RIA Partner', requiresKyc: true, enrolled: false, badge: 'IV', tag: 'Offers', regulatoryNote: 'SEBI registered investment entity' },
  { slug: 'pigmy', name: 'Pigmy Savings', shortDesc: 'Daily agent collections & passbook', partner: 'Credit Co-op', requiresKyc: true, enrolled: false, badge: 'PG', tag: 'KYC', regulatoryNote: 'Verified daily agent receipts' },
  { slug: 'recharge', name: 'Bills & Recharge', shortDesc: 'Mobile, DTH & electricity BBPS', partner: 'NPCI BBPS', requiresKyc: false, enrolled: true, badge: 'BB', tag: 'Cashback', regulatoryNote: 'Authorized BBPS biller' },
  { slug: 'ecommerce', name: 'E-commerce Mart', shortDesc: 'Catalogue, cart & delivery tracking', partner: 'Meenakshi Mart', requiresKyc: false, enrolled: false, badge: 'EC', tag: 'Offers', regulatoryNote: 'GST invoice & return policy' },
  { slug: 'fastag', name: 'FASTag', shortDesc: 'Vehicle linking & instant top-up', partner: 'NETC FASTag', requiresKyc: false, enrolled: false, badge: 'FT', regulatoryNote: 'NETC issuer integration' },
  { slug: 'travel', name: 'Travel Schemes', shortDesc: 'Group tours & installment plans', partner: 'Meenakshi Holidays', requiresKyc: false, enrolled: false, badge: 'TR', tag: 'Offers', regulatoryNote: 'Installment booking protection' },
  { slug: 'health', name: 'Health & Clinic', shortDesc: 'Member doctors, checkups & blood bank', partner: 'Community Health Wing', requiresKyc: false, enrolled: false, badge: 'HC', tag: 'Offers', regulatoryNote: 'Verified community physicians' },
  { slug: 'education', name: 'Education & Tuition', shortDesc: 'Scholarships, coaching & workshops', partner: 'Meenakshi Vidya Trust', requiresKyc: false, enrolled: false, badge: 'ED', tag: 'Offers', regulatoryNote: 'Student support & mentoring' },
  { slug: 'matrimony', name: 'Family Matrimony', shortDesc: 'Verified community family profiles', partner: 'Community Committee', requiresKyc: true, enrolled: false, badge: 'FM', tag: 'KYC', regulatoryNote: 'Family-verified profiles only' },
  { slug: 'hall_booking', name: 'Hall Booking', shortDesc: 'Events, pooja & function hall slots', partner: 'Meenakshi Courtyard', requiresKyc: false, enrolled: false, badge: 'HB', tag: 'Offers', regulatoryNote: 'Member discount rates apply' },
  { slug: 'legal', name: 'Legal & Advisory', shortDesc: 'Property, GST, ITR & notary help', partner: 'Member Advocates', requiresKyc: false, enrolled: false, badge: 'LG', regulatoryNote: 'Verified community advisors' },
  { slug: 'jobs', name: 'Jobs & Skills Board', shortDesc: 'Local hiring, shops & apprenticeships', partner: 'Community Trade Guild', requiresKyc: false, enrolled: false, badge: 'JB', tag: 'Offers', regulatoryNote: 'Free postings for members' },
];
