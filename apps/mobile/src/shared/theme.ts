import { Platform } from 'react-native';

export type FestivalKey = 'PONGAL' | 'REPUBLIC_DAY' | 'UGADI' | 'NAVRATRI' | 'DEEPAVALI';

export const COLORS = {
  // Brand Palette (60% ivory/white, 30% emerald green, 10% gold & maroon)
  primary: '#0B6E4F',       // Emerald green (headers, main buttons)
  primaryDark: '#08543C',   // Deep emerald (pressed / emphasis)
  navy: '#08543C',          // Legacy alias -> deep emerald
  primaryLight: '#E6F4EF',  // Soft emerald tint
  primaryBorder: '#B9DFD1', // Soft emerald border

  accent: '#0B6E4F',        // Legacy alias -> emerald (keeps links high-contrast)
  gold: '#D4A017',          // Temple gold (highlights, icons, badges - NOT small text)
  goldBright: '#E5B832',    // Subtle shimmer gold
  amberBg: '#FDF3D3',       // Warm cream-gold badge background
  amberText: '#6B4C00',     // High-contrast dark gold/bronze text (>= 7:1 on #FDF3D3)

  maroon: '#8E1F3F',        // Kumkum maroon (events, important alerts)
  maroonDark: '#6E1630',
  maroonBg: '#FCEBF0',      // Soft kumkum tint
  plum: '#8E1F3F',          // Legacy alias -> kumkum maroon

  canvas: '#F4F8F6',        // Crisp airy soft sage-white background (replaces cream)
  white: '#FFFFFF',         // Pure white cards
  surfaceWarm: '#E9F2EE',   // Subtle soft mint sub-surface
  text: '#1F2933',          // Dark charcoal primary text
  muted: '#52606D',         // High-contrast muted slate (>= 5.8:1 on white/ivory)
  border: '#E9DFCE',        // Warm subtle border
  inputBg: '#FFFDF8',       // Warm ivory-white input field

  success: '#0B6E4F',
  successBg: '#E6F4EF',
  warning: '#8A5300',
  warningBg: '#FEF3D6',
  danger: '#8E1F3F',
  dangerBg: '#FCEBF0',
};

export const FONTS = {
  heading: Platform.select({
    web: "'Poppins', system-ui, -apple-system, sans-serif",
    default: 'Poppins',
  }),
  body: Platform.select({
    web: "'Inter', system-ui, -apple-system, sans-serif",
    default: 'Inter',
  }),
};

export const RADIUS = {
  card: 16,
  pill: 999,
  button: 16,
  badge: 999,
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  minTap: 48,
};

export const SHADOWS = {
  card: Platform.select({
    web: {
      shadowColor: '#2C1E0F',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.06,
      shadowRadius: 12,
      elevation: 2,
    },
    default: {
      shadowColor: '#2C1E0F',
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.08,
      shadowRadius: 10,
      elevation: 3,
    },
  }),
  soft: {
    shadowColor: '#0B6E4F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 4,
  },
};

export interface FestivalTheme {
  key: FestivalKey;
  label: string;
  greeting: string;
  title: string;
  subtitle: string;
  dateLabel: string;
  venue: string;
  bg: string;
  accent: string;
  badgeBg: string;
  badgeText: string;
  ctaLabel: string;
  motto: string;
}

export const FESTIVAL_THEMES: Record<FestivalKey, FestivalTheme> = {
  PONGAL: {
    key: 'PONGAL',
    label: 'Pongal',
    greeting: 'Iniya Pongal Nalvazhthukkal',
    title: 'Community Pongal & Kolam Utsavam',
    subtitle: 'Traditional sweet pongal, sugarcane, kolam contest & cultural songs for all ages.',
    dateLabel: '14 Jan · 7:30 AM',
    venue: 'Meenakshi Courtyard',
    bg: '#0B6E4F',
    accent: '#D4A017',
    badgeBg: '#FDF3D3',
    badgeText: '#6B4C00',
    ctaLabel: 'Join Event',
    motto: 'Harvest of joy & gratitude',
  },
  REPUBLIC_DAY: {
    key: 'REPUBLIC_DAY',
    label: '26 Jan',
    greeting: 'Happy Republic Day, India!',
    title: 'Republic Day Flag Hoisting & Meet',
    subtitle: 'Join neighbours for 26 Jan flag hoisting, patriotic songs, kids march & sweets.',
    dateLabel: '26 Jan · 8:00 AM',
    venue: 'Main Courtyard',
    bg: '#1F3A60',
    accent: '#D4A017',
    badgeBg: '#FDF3D3',
    badgeText: '#6B4C00',
    ctaLabel: 'Join Event',
    motto: 'Unity, pride & service',
  },
  UGADI: {
    key: 'UGADI',
    label: 'Ugadi',
    greeting: 'Ugadi Subhakankshalu',
    title: 'Ugadi New Year & Panchanga Shravana',
    subtitle: 'Celebrate the new year with traditional prayers, neem-jaggery prasad & lunch.',
    dateLabel: '07 Apr · 7:00 AM',
    venue: 'Temple Hall',
    bg: '#08543C',
    accent: '#D4A017',
    badgeBg: '#FDF3D3',
    badgeText: '#6B4C00',
    ctaLabel: 'Join Event',
    motto: 'Fresh beginnings together',
  },
  NAVRATRI: {
    key: 'NAVRATRI',
    label: 'Navratri',
    greeting: 'Subha Navratri Wishes',
    title: 'Golu Darshan & Bhajan Evening',
    subtitle: 'Bring family for the 9-step Golu showcase, sundal prasad, and devotional music.',
    dateLabel: '11 Oct · 6:00 PM',
    venue: 'Temple Hall, Block B',
    bg: '#8E1F3F',
    accent: '#D4A017',
    badgeBg: '#FDF3D3',
    badgeText: '#6B4C00',
    ctaLabel: "I'm Coming",
    motto: 'Tradition, music & togetherness',
  },
  DEEPAVALI: {
    key: 'DEEPAVALI',
    label: 'Deepavali',
    greeting: 'Happy Deepavali, Family!',
    title: 'Deepavali Lamp Lighting & Sweets Meet',
    subtitle: 'Join neighbours for clay diya lighting, homemade sweets sharing, and safe sparklers.',
    dateLabel: '01 Nov · 6:30 PM',
    venue: 'Main Lawn Pavilion',
    bg: '#08543C',
    accent: '#D4A017',
    badgeBg: '#FDF3D3',
    badgeText: '#6B4C00',
    ctaLabel: "I'm Coming",
    motto: 'Festival of lights & warmth',
  },
};
