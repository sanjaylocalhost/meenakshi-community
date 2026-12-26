import React from 'react';
import Svg, { Circle, Ellipse, Path, Polygon, Rect } from 'react-native-svg';
import { ServiceSlug } from '../types';

interface IconProps {
  size?: number;
  color?: string;
  active?: boolean;
}

const SKY_BLUE = '#1D7AE8';
const GOLD = '#F5C443';
const MUTED = '#64748B';

export const BrandUserIcon: React.FC<IconProps> = ({ size = 22, color = SKY_BLUE }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="8.5" r="3.6" fill={color} />
    <Path d="M5.5 19.5C6.2 15.8 8.8 14 12 14C15.2 14 17.8 15.8 18.5 19.5Z" fill={color} />
  </Svg>
);

export const BackArrowIcon: React.FC<IconProps> = ({ size = 20, color = '#FFFFFF' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M19 12H5M5 12L11.5 5.5M5 12L11.5 18.5" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const MenuHamburgerIcon: React.FC<IconProps> = ({ size = 20, color = '#FFFFFF' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M4 7H20M4 12H20M4 17H20" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
  </Svg>
);

export const BellIcon: React.FC<IconProps> = ({ size = 20, color = '#FFFFFF' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M18 8A6 6 0 0 0 6 8C6 15 3 17 3 17H21C21 17 18 15 18 8Z"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path d="M13.73 21A2 2 0 0 1 10.27 21" stroke={color} strokeWidth={2} strokeLinecap="round" />
  </Svg>
);

export const InfoCircleIcon: React.FC<IconProps> = ({ size = 20, color = '#FFFFFF' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth={2} />
    <Path d="M12 11V16" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
    <Circle cx="12" cy="8" r="1.2" fill={color} />
  </Svg>
);

export const EyeIcon: React.FC<IconProps> = ({ size = 19, color = '#64748B' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M2.5 12C4.6 7.8 8 5.5 12 5.5C16 5.5 19.4 7.8 21.5 12C19.4 16.2 16 18.5 12 18.5C8 18.5 4.6 16.2 2.5 12Z"
      stroke={color}
      strokeWidth={1.9}
      strokeLinejoin="round"
    />
    <Circle cx="12" cy="12" r="3" stroke={color} strokeWidth={1.9} />
  </Svg>
);

export const EyeOffIcon: React.FC<IconProps> = ({ size = 19, color = '#64748B' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M3 3L21 21M10.6 10.6A2.8 2.8 0 0 0 13.4 13.4M9.4 5.9A9.7 9.7 0 0 1 12 5.5C16 5.5 19.4 7.8 21.5 12A13.6 13.6 0 0 1 18.1 16.3M6.2 7.5A13.4 13.4 0 0 0 2.5 12C4.6 16.2 8 18.5 12 18.5C13.7 18.5 15.2 18.1 16.6 17.3"
      stroke={color}
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const LocationPinIcon: React.FC<IconProps> = ({ size = 16, color = SKY_BLUE }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 21C12 21 18.5 14.8 18.5 9.8C18.5 6.2 15.6 3.5 12 3.5C8.4 3.5 5.5 6.2 5.5 9.8C5.5 14.8 12 21 12 21Z"
      stroke={color}
      strokeWidth={2}
      fill="#DBEAFE"
    />
    <Circle cx="12" cy="9.8" r="2.3" fill={color} />
  </Svg>
);

export const SupportHeadsetIcon: React.FC<IconProps> = ({ size = 20, color = SKY_BLUE }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M4 13V11A8 8 0 0 1 20 11V13" stroke={color} strokeWidth={2} strokeLinecap="round" />
    <Rect x="3" y="12" width="3.5" height="6" rx="1.5" fill={color} />
    <Rect x="17.5" y="12" width="3.5" height="6" rx="1.5" fill={color} />
    <Path d="M19 18V19.2A2.3 2.3 0 0 1 16.7 21.5H13" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
  </Svg>
);

export const GlobeIcon: React.FC<IconProps> = ({ size = 20, color = SKY_BLUE }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth={1.9} fill="#E0F2FE" />
    <Ellipse cx="12" cy="12" rx="4" ry="9" stroke={color} strokeWidth={1.7} />
    <Path d="M3.5 9.5H20.5M3.5 14.5H20.5" stroke={color} strokeWidth={1.7} />
  </Svg>
);

export const ShieldLockIcon: React.FC<IconProps> = ({ size = 20, color = SKY_BLUE }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x="5" y="11" width="14" height="10" rx="2.5" fill={GOLD} stroke="#B45309" strokeWidth={1.5} />
    <Path d="M8 11V7.5A4 4 0 0 1 16 7.5V11" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
    <Circle cx="12" cy="16" r="1.4" fill="#0F172A" />
  </Svg>
);

export const PhoneIcon: React.FC<IconProps> = ({ size = 20, color = '#DC2626' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M6.6 10.8C8 13.5 10.5 16 13.2 17.4L15.4 15.2C15.7 14.9 16.1 14.8 16.5 14.9C17.7 15.3 19 15.5 20.3 15.5C20.9 15.5 21.4 16 21.4 16.6V20.1C21.4 20.7 20.9 21.2 20.3 21.2C10.9 21.2 3.3 13.6 3.3 4.2C3.3 3.6 3.8 3.1 4.4 3.1H7.9C8.5 3.1 9 3.6 9 4.2C9 5.5 9.2 6.8 9.6 8C9.7 8.4 9.6 8.8 9.3 9.1L6.6 10.8Z"
      fill={color}
    />
  </Svg>
);

export const ChatBubbleIcon: React.FC<IconProps> = ({ size = 20, color = '#15803D' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M4 5.5A2.5 2.5 0 0 1 6.5 3H17.5A2.5 2.5 0 0 1 20 5.5V14.5A2.5 2.5 0 0 1 17.5 17H9L4.5 20.5V17H6.5"
      stroke={color}
      strokeWidth={2}
      strokeLinejoin="round"
    />
    <Circle cx="9" cy="10" r="1.1" fill={color} />
    <Circle cx="12" cy="10" r="1.1" fill={color} />
    <Circle cx="15" cy="10" r="1.1" fill={color} />
  </Svg>
);

export const MailOutlineIcon: React.FC<IconProps> = ({ size = 20, color = '#475569' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x="3" y="5" width="18" height="14" rx="2.2" stroke={color} strokeWidth={1.9} />
    <Path d="M4 7L12 13L20 7" stroke={color} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const QuestionCircleIcon: React.FC<IconProps> = ({ size = 20, color = '#DC2626' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth={2} />
    <Path d="M9.5 9.2A2.6 2.6 0 0 1 14.5 10C14.5 11.7 12 12 12 13.8" stroke={color} strokeWidth={2} strokeLinecap="round" />
    <Circle cx="12" cy="17" r="1.1" fill={color} />
  </Svg>
);

export const HomeIcon: React.FC<IconProps> = ({ size = 22, active = false }) => {
  const main = active ? SKY_BLUE : MUTED;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3.5 10.6L12 3.8L20.5 10.6V19.6C20.5 20.4 19.9 21 19.1 21H4.9C4.1 21 3.5 20.4 3.5 19.6V10.6Z"
        stroke={main}
        strokeWidth={active ? 2.2 : 1.9}
        fill={active ? '#DCEBFF' : 'none'}
        strokeLinejoin="round"
      />
      <Path d="M9.5 21V14H14.5V21" stroke={main} strokeWidth={1.9} strokeLinejoin="round" />
    </Svg>
  );
};

export const CommunityIcon: React.FC<IconProps> = ({ size = 22, active = false }) => {
  const main = active ? SKY_BLUE : MUTED;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="9.2" cy="8.5" r="3" fill={main} />
      <Path d="M3.5 18.5C3.9 15.2 6.2 13.3 9.2 13.3C12.2 13.3 14.5 15.2 14.9 18.5H3.5Z" fill={main} />
      <Circle cx="16.4" cy="9.6" r="2.4" fill={active ? '#38BDF8' : GOLD} />
      <Path d="M14.8 18.5C15.1 15.9 16.5 14.2 18.4 14.2C20.2 14.2 21.3 15.7 21.6 18.5H14.8Z" fill={active ? '#38BDF8' : GOLD} />
    </Svg>
  );
};

export const ScanQrIcon: React.FC<IconProps> = ({ size = 22, color = '#FFFFFF' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4H18.5A1.5 1.5 0 0 1 20 5.5V8M20 16V18.5A1.5 1.5 0 0 1 18.5 20H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
    />
    <Rect x="7" y="7" width="4" height="4" rx="0.9" fill={color} />
    <Rect x="13" y="7" width="4" height="4" rx="0.9" fill={color} />
    <Rect x="7" y="13" width="4" height="4" rx="0.9" fill={color} />
    <Rect x="13" y="13" width="4" height="4" rx="0.9" fill={GOLD} />
  </Svg>
);

export const ServicesIcon: React.FC<IconProps> = ({ size = 22, active = false }) => {
  const primaryFill = active ? SKY_BLUE : MUTED;
  const accentFill = active ? '#38BDF8' : '#94A3B8';
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="3.5" y="3.5" width="7.5" height="7.5" rx="2.1" fill={primaryFill} />
      <Rect x="13" y="3.5" width="7.5" height="7.5" rx="2.1" fill={accentFill} />
      <Rect x="3.5" y="13" width="7.5" height="7.5" rx="2.1" fill={accentFill} />
      <Rect x="13" y="13" width="7.5" height="7.5" rx="2.1" fill={primaryFill} />
    </Svg>
  );
};

export const ProfileIcon: React.FC<IconProps> = ({ size = 22, active = false, color }) => {
  const main = color || (active ? SKY_BLUE : MUTED);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="8.2" r="3.6" fill={main} />
      <Path d="M4.5 19.5C5.2 15.6 8.2 13.5 12 13.5C15.8 13.5 18.8 15.6 19.5 19.5H4.5Z" fill={main} />
    </Svg>
  );
};

export const CardIdIcon: React.FC<IconProps> = ({ size = 22 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x="3" y="5" width="18" height="14" rx="2.8" fill={SKY_BLUE} />
    <Circle cx="8.5" cy="11.5" r="2.1" fill={GOLD} />
    <Path d="M6.2 15.6C6.7 14.3 7.5 13.8 8.5 13.8C9.5 13.8 10.3 14.3 10.8 15.6" fill={GOLD} />
    <Rect x="13" y="9.2" width="5.5" height="1.8" rx="0.9" fill="#FFFFFF" />
    <Rect x="13" y="13" width="4.2" height="1.8" rx="0.9" fill={GOLD} />
  </Svg>
);

export const GridTilesIcon: React.FC<IconProps> = ({ size = 22 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x="3.5" y="3.5" width="7.5" height="7.5" rx="2" fill={GOLD} />
    <Rect x="13" y="3.5" width="7.5" height="7.5" rx="2" fill={SKY_BLUE} />
    <Rect x="3.5" y="13" width="7.5" height="7.5" rx="2" fill={SKY_BLUE} />
    <Rect x="13" y="13" width="7.5" height="7.5" rx="2" fill={GOLD} />
  </Svg>
);

export const ChevronDownIcon: React.FC<IconProps> = ({ size = 20, color = '#FFFFFF' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M6 9L12 15L18 9" stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const GiftIcon: React.FC<IconProps> = ({ size = 18, color = SKY_BLUE }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x="3" y="8" width="18" height="4" rx="1" stroke={color} strokeWidth={2} />
    <Path d="M5 12V20H19V12M12 8V20" stroke={color} strokeWidth={2} />
    <Path d="M12 8C12 5.5 9.5 4 8 5.5C6.8 6.7 8.5 8 12 8ZM12 8C12 5.5 14.5 4 16 5.5C17.2 6.7 15.5 8 12 8Z" stroke={color} strokeWidth={1.8} />
  </Svg>
);

export const SearchIcon: React.FC<IconProps> = ({ size = 16, color = '#64748B' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="11" cy="11" r="7" stroke={color} strokeWidth={2} />
    <Path d="M16.5 16.5L21 21" stroke={color} strokeWidth={2} strokeLinecap="round" />
  </Svg>
);

export const StarIcon: React.FC<IconProps> = ({ size = 14, color = GOLD }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <Path d="M12 2L14.9 8.6L22 9.3L16.6 14L18.2 21L12 17.3L5.8 21L7.4 14L2 9.3L9.1 8.6L12 2Z" />
  </Svg>
);

export const PlusCircleIcon: React.FC<IconProps> = ({ size = 14, color = GOLD }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="9" fill={color} />
    <Path d="M12 8V16M8 12H16" stroke={SKY_BLUE} strokeWidth={2.4} strokeLinecap="round" />
  </Svg>
);

export const ShareIcon: React.FC<IconProps> = ({ size = 16, color = SKY_BLUE }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="18" cy="5" r="2.5" stroke={color} strokeWidth={2} />
    <Circle cx="6" cy="12" r="2.5" stroke={color} strokeWidth={2} />
    <Circle cx="18" cy="19" r="2.5" stroke={color} strokeWidth={2} />
    <Path d="M8.3 10.8L15.7 6.2M8.3 13.2L15.7 17.8" stroke={color} strokeWidth={2} />
  </Svg>
);

export const CameraIcon: React.FC<IconProps> = ({ size = 18, color = '#FFFFFF' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M4 8A2 2 0 0 1 6 6H8.5L10 4H14L15.5 6H18A2 2 0 0 1 20 8V18A2 2 0 0 1 18 20H6A2 2 0 0 1 4 18V8Z" stroke={color} strokeWidth={2} />
    <Circle cx="12" cy="13" r="3.2" stroke={color} strokeWidth={2} />
  </Svg>
);

export const WalletIcon: React.FC<IconProps> = ({ size = 18, color = '#FFFFFF' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x="3" y="6" width="18" height="13" rx="2.5" stroke={color} strokeWidth={2} />
    <Path d="M15 12.5H21" stroke={color} strokeWidth={2} strokeLinecap="round" />
    <Circle cx="17" cy="12.5" r="1" fill={color} />
  </Svg>
);

export const ServiceSvgIcon: React.FC<{ slug: ServiceSlug; size?: number; color?: string }> = ({
  slug,
  size = 34,
}) => {
  switch (slug) {
    case 'chits':
      return (
        <Svg width={size} height={size} viewBox="0 0 36 36" fill="none">
          <Ellipse cx="18" cy="26.5" rx="11" ry="4" fill="#B7811A" />
          <Ellipse cx="18" cy="24.5" rx="11" ry="4" fill="#E3B341" />
          <Ellipse cx="18" cy="20.5" rx="11" ry="4" fill="#B7811A" />
          <Ellipse cx="18" cy="18.5" rx="11" ry="4" fill="#EAB948" />
          <Ellipse cx="18" cy="14.5" rx="11" ry="4" fill="#C48F21" />
          <Ellipse cx="18" cy="12" rx="11" ry="4" fill="#F5CB5C" />
        </Svg>
      );
    case 'insurance':
      return (
        <Svg width={size} height={size} viewBox="0 0 36 36" fill="none">
          <Path d="M18 4L29 8.5V17.5C29 24.4 24.3 29.8 18 32C11.7 29.8 7 24.4 7 17.5V8.5L18 4Z" fill="#2580EA" />
          <Path d="M13 18.2L16.3 21.5L23.5 14.2" stroke="#FFFFFF" strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );
    case 'loans':
      return (
        <Svg width={size} height={size} viewBox="0 0 36 36" fill="none">
          <Polygon points="18,5 30,12 6,12" fill="#1D7AE8" />
          <Circle cx="18" cy="9.4" r="1.7" fill="#F5CB5C" />
          <Rect x="7.5" y="12.5" width="21" height="2" fill="#60A5FA" />
          <Rect x="9" y="15.5" width="3.2" height="10" rx="0.8" fill="#4B9BF5" />
          <Rect x="16.4" y="15.5" width="3.2" height="10" rx="0.8" fill="#4B9BF5" />
          <Rect x="23.8" y="15.5" width="3.2" height="10" rx="0.8" fill="#4B9BF5" />
          <Rect x="6" y="26.5" width="24" height="3.2" rx="1" fill="#1D7AE8" />
        </Svg>
      );
    case 'gold':
      return (
        <Svg width={size} height={size} viewBox="0 0 36 36" fill="none">
          <Polygon points="13,10 23,10 25.5,17 10.5,17" fill="#F4C74E" />
          <Polygon points="13,10 23,10 21.5,12.5 14.5,12.5" fill="#FDE28A" />
          <Polygon points="7.5,18.5 17.5,18.5 20,25.5 5,25.5" fill="#C99725" />
          <Polygon points="18.5,18.5 28.5,18.5 31,25.5 16,25.5" fill="#E6B43A" />
        </Svg>
      );
    case 'investments':
      return (
        <Svg width={size} height={size} viewBox="0 0 36 36" fill="none">
          <Rect x="6" y="20" width="6" height="10" rx="1.8" fill="#60A5FA" />
          <Rect x="15" y="15" width="6" height="15" rx="1.8" fill="#3B82F6" />
          <Rect x="24" y="10" width="6" height="20" rx="1.8" fill="#1D7AE8" />
          <Circle cx="27" cy="6.2" r="2.6" fill="#F5CB5C" />
        </Svg>
      );
    case 'pigmy':
      return (
        <Svg width={size} height={size} viewBox="0 0 36 36" fill="none">
          <Circle cx="21" cy="7.5" r="3" fill="#F5CB5C" />
          <Ellipse cx="18" cy="20" rx="10" ry="7.8" fill="#F48FB1" />
          <Circle cx="28" cy="19.5" r="2.2" fill="#EC6B94" />
          <Polygon points="12,13 15,9.5 16.5,13.5" fill="#F06292" />
          <Rect x="11.5" y="25.5" width="3.2" height="4.5" rx="1.2" fill="#EC6B94" />
          <Rect x="21" y="25.5" width="3.2" height="4.5" rx="1.2" fill="#EC6B94" />
          <Circle cx="23" cy="18" r="1.1" fill="#0F172A" />
        </Svg>
      );
    case 'recharge':
      return (
        <Svg width={size} height={size} viewBox="0 0 36 36" fill="none">
          <Rect x="10" y="5" width="16" height="26" rx="3.2" fill="#1D7AE8" />
          <Rect x="12" y="8" width="12" height="18" rx="1.5" fill="#DBEAFE" />
          <Path d="M19 11L14.5 17.5H18L17 23L21.5 16.5H18L19 11Z" fill="#F59E0B" />
        </Svg>
      );
    case 'fastag':
      return (
        <Svg width={size} height={size} viewBox="0 0 36 36" fill="none">
          <Path d="M7 20L9.8 12.2C10.3 10.8 11.6 10 13 10H23C24.4 10 25.7 10.8 26.2 12.2L29 20V26H25.8V24H10.2V26H7V20Z" fill="#2580EA" />
          <Rect x="11" y="12.2" width="14" height="5" rx="1.2" fill="#DBEAFE" />
          <Circle cx="11.5" cy="20.5" r="1.8" fill="#F5CB5C" />
          <Circle cx="24.5" cy="20.5" r="1.8" fill="#F5CB5C" />
        </Svg>
      );
    case 'ecommerce':
      return (
        <Svg width={size} height={size} viewBox="0 0 36 36" fill="none">
          <Path d="M8 12H28L26.5 29H9.5L8 12Z" fill="#1D7AE8" />
          <Path d="M13 12V9.5C13 6.8 15.2 5 18 5C20.8 5 23 6.8 23 9.5V12" stroke="#F5CB5C" strokeWidth={2.5} strokeLinecap="round" />
          <Circle cx="18" cy="20" r="3.2" fill="#F5CB5C" />
        </Svg>
      );
    case 'travel':
    default:
      return (
        <Svg width={size} height={size} viewBox="0 0 36 36" fill="none">
          <Path d="M30 22V19L20 13V6.5C20 5.1 18.9 4 17.5 4C16.1 4 15 5.1 15 6.5V13L5 19V22L15 19V26.5L12 28.5V30.5L17.5 29L23 30.5V28.5L20 26.5V19L30 22Z" fill="#2580EA" />
        </Svg>
      );
  }
};
