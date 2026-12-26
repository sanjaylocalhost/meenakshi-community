import { BuySellListing, CommunityEvent, MobileCommunity } from '../../shared/types';

export const INITIAL_COMMUNITIES: MobileCommunity[] = [
  { id: 'c1', code: 'BLR-MERCHANTS', name: 'Bengaluru Merchants & Traders Guild', category: 'TRADE', locality: 'Chickpet & Jayanagar', city: 'Bengaluru', pincode: '560002', isFreeRegistration: true, membersCount: 4820, joined: true },
  { id: 'c2', code: 'KA-AGRI-COOP', name: 'Karnataka Agri & Dairy Community', category: 'REGIONAL', locality: 'Vijayanagar & Mandya', city: 'Mysuru', pincode: '570017', isFreeRegistration: true, membersCount: 3410, joined: false },
  { id: 'c3', code: 'SOUTH-TECH-GUILD', name: 'South India Tech & Freelancers', category: 'PROFESSIONAL', locality: 'HITEC City', city: 'Hyderabad', pincode: '500081', isFreeRegistration: true, membersCount: 2790, joined: false },
  { id: 'c4', code: 'HERITAGE-RWA', name: 'Heritage Residency Welfare Assoc.', category: 'RESIDENTIAL', locality: 'Adyar', city: 'Chennai', pincode: '600020', isFreeRegistration: true, membersCount: 1438, joined: false },
];

export const BUY_SELL_CATEGORIES: Array<BuySellListing['category']> = [
  'Food',
  'Services',
  'Electronics',
  'Vehicles',
  'Kids Items',
  'Furniture',
  'Home Decor',
  'Others',
];

export const INITIAL_BUY_SELL: BuySellListing[] = [
  {
    id: 'bs-1',
    title: 'IKEA Coffee Table (Solid Oak)',
    category: 'Furniture',
    price: 0,
    locality: 'Jayanagar',
    sellerName: 'Ananya Rao',
    sellerContact: '+91 98450 33112',
    description: 'Gently used living room coffee table, free pickup within community.',
    createdAt: 'Today',
  },
  {
    id: 'bs-2',
    title: '4 Seater Dining Table Set',
    category: 'Furniture',
    price: 45000,
    locality: 'Indiranagar',
    sellerName: 'Vikram Menon',
    sellerContact: '+91 98801 44223',
    description: 'Teakwood 4-seater dining table with cushioned chairs.',
    createdAt: 'Yesterday',
  },
  {
    id: 'bs-3',
    title: 'Homemade Millet Snacks & Pickles',
    category: 'Food',
    price: 250,
    locality: 'Chickpet',
    sellerName: 'Lakshmi Kitchen',
    sellerContact: '+91 99002 55334',
    description: 'Freshly prepared ragi murukku and mango avakaya jars.',
    createdAt: '2d ago',
  },
  {
    id: 'bs-4',
    title: 'Honda Activa 6G (2023 Model)',
    category: 'Vehicles',
    price: 62000,
    locality: 'Vijayanagar',
    sellerName: 'Karthik Gowda',
    sellerContact: '+91 97401 66445',
    description: 'Single owner, 9,400 km driven, comprehensive insurance active.',
    createdAt: '3d ago',
  },
];

export const INITIAL_EVENTS: CommunityEvent[] = [
  {
    id: 'ev-1',
    title: 'Annual community meet, 21 Dec',
    dateLabel: '21 Dec 2026 · 10:30 AM',
    locality: 'Jayanagar 4th Block Hall',
    communityName: 'Bengaluru Merchants & Traders Guild',
    rsvpCount: 148,
    rsvped: false,
  },
  {
    id: 'ev-2',
    title: 'Free Health & Dental Checkup Camp',
    dateLabel: '27 Dec 2026 · 9:00 AM',
    locality: 'Indiranagar Club Ground',
    communityName: 'Heritage Residency Welfare Assoc.',
    rsvpCount: 94,
    rsvped: false,
  },
  {
    id: 'ev-3',
    title: 'MSME Gold & Chit Awareness Workshop',
    dateLabel: '04 Jan 2027 · 4:00 PM',
    locality: 'Chickpet Trade Centre',
    communityName: 'Bengaluru Merchants & Traders Guild',
    rsvpCount: 72,
    rsvped: true,
  },
];
