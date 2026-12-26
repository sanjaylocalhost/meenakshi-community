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
];
