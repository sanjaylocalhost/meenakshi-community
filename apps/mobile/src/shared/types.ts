export type ServiceSlug =
  | 'ecommerce'
  | 'chits'
  | 'gold'
  | 'loans'
  | 'pigmy'
  | 'insurance'
  | 'investments'
  | 'recharge'
  | 'fastag'
  | 'travel'
  | 'health'
  | 'education'
  | 'matrimony'
  | 'hall_booking'
  | 'legal'
  | 'jobs';

export interface MobileService {
  slug: ServiceSlug;
  name: string;
  shortDesc: string;
  partner: string;
  requiresKyc: boolean;
  enrolled: boolean;
  badge: string;
  tag?: 'Offers' | 'Cashback' | 'KYC';
  regulatoryNote: string;
}

export interface MobileCommunity {
  id: string;
  code: string;
  name: string;
  category: string;
  locality: string;
  city: string;
  pincode: string;
  isFreeRegistration: boolean;
  membersCount: number;
  joined: boolean;
}

export interface MobileTransaction {
  id: string;
  orderNumber: string;
  title: string;
  gateway: 'RAZORPAY' | 'CASHFREE' | 'SCAN_PAY';
  amount: number;
  status: 'SUCCESS' | 'PENDING' | 'REFUNDED';
  invoiceNo: string;
  date: string;
}

export interface LoyaltyEntry {
  id: string;
  type: 'EARN' | 'REDEEM';
  points: number;
  description: string;
  date: string;
}

export interface LocalProvider {
  id: string;
  name: string;
  occupation: string;
  category: string;
  keywords: string[];
  locality: string;
  city: string;
  pincode: string;
  community: string;
  phone: string;
  rating: string;
  kycVerified: boolean;
  bio?: string;
}

export interface BuySellListing {
  id: string;
  title: string;
  category: 'Food' | 'Services' | 'Electronics' | 'Vehicles' | 'Kids Items' | 'Furniture' | 'Home Decor' | 'Others';
  price: number; // 0 = FREE
  locality: string;
  sellerName: string;
  sellerContact: string;
  description: string;
  createdAt: string;
}

export interface CommunityEvent {
  id: string;
  title: string;
  dateLabel: string;
  locality: string;
  communityName: string;
  rsvpCount: number;
  rsvped: boolean;
}

export interface SupportTicketItem {
  id: string;
  ticketNo: string;
  category: string;
  subject: string;
  description: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  updatedLabel: string;
}

export interface SavedAddressItem {
  id: string;
  label: string;
  line1: string;
  city: string;
  pincode: string;
  isDefault: boolean;
}
