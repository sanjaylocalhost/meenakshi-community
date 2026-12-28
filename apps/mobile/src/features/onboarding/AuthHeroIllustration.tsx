import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

export const GoogleGLogo: React.FC<{ size?: number }> = ({ size = 20 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      fill="#4285F4"
    />
    <Path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      fill="#34A853"
    />
    <Path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      fill="#FBBC05"
    />
    <Path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      fill="#EA4335"
    />
  </Svg>
);

export const MailSvgIcon: React.FC<{ size?: number; color?: string }> = ({ size = 18, color = '#52606D' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x="3" y="5" width="18" height="14" rx="2.5" stroke={color} strokeWidth={1.9} />
    <Path d="M4 7L12 13L20 7" stroke={color} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const UserSvgIcon: React.FC<{ size?: number; color?: string }> = ({ size = 17, color = '#FFFFFF' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="8" r="4" stroke={color} strokeWidth={2} />
    <Path d="M4.5 20C5.3 16.6 8.3 14.6 12 14.6C15.7 14.6 18.7 16.6 19.5 20" stroke={color} strokeWidth={2} strokeLinecap="round" />
  </Svg>
);

export const UserPlusSvgIcon: React.FC<{ size?: number; color?: string }> = ({ size = 17, color = '#52606D' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="10" cy="8" r="3.6" stroke={color} strokeWidth={1.9} />
    <Path d="M3.5 19.5C4.2 16.4 6.8 14.5 10 14.5C13.2 14.5 15.8 16.4 16.5 19.5" stroke={color} strokeWidth={1.9} strokeLinecap="round" />
    <Path d="M19 8V14M16 11H22" stroke={color} strokeWidth={2} strokeLinecap="round" />
  </Svg>
);

export const LockSvgIcon: React.FC<{ size?: number; color?: string }> = ({ size = 16, color = '#FFFFFF' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x="5" y="11" width="14" height="10" rx="2.5" stroke={color} strokeWidth={2} />
    <Path d="M8 11V7.5A4 4 0 0 1 16 7.5V11" stroke={color} strokeWidth={2} strokeLinecap="round" />
    <Circle cx="12" cy="16" r="1.2" fill={color} />
  </Svg>
);

export const AuthSkylineIllustration: React.FC = () => (
  <View style={{ width: '100%', height: 102, overflow: 'hidden', marginTop: 4 }}>
    <Svg width="100%" height="102" viewBox="0 0 360 102" preserveAspectRatio="xMidYMax slice">
      {/* Subtle temple-inspired silhouette & warm emerald hills */}
      <Rect x="14" y="42" width="28" height="60" rx="4" fill="#D4ECE2" opacity={0.45} />
      <Rect x="50" y="26" width="34" height="76" rx="4" fill="#BCE1D2" opacity={0.45} />
      <Rect x="272" y="24" width="38" height="78" rx="4" fill="#BCE1D2" opacity={0.45} />
      <Rect x="316" y="44" width="28" height="58" rx="4" fill="#D4ECE2" opacity={0.45} />

      {/* Festive community members silhouettes */}
      <Path d="M90 102 C90 72 122 72 122 102 Z" fill="#0B6E4F" />
      <Circle cx="106" cy="59" r="10.5" fill="#1F2933" />
      <Path d="M120 102 C120 74 150 74 150 102 Z" fill="#8E1F3F" />
      <Circle cx="135" cy="63" r="10" fill="#2D3748" />
      <Path d="M148 102 C148 68 188 68 188 102 Z" fill="#D4A017" />
      <Circle cx="168" cy="55" r="11" fill="#1F2933" />
      <Path d="M186 102 C186 74 218 74 218 102 Z" fill="#0B6E4F" />
      <Circle cx="202" cy="63" r="10" fill="#2D3748" />
      <Path d="M216 102 C216 70 252 70 252 102 Z" fill="#8E1F3F" />
      <Circle cx="234" cy="58" r="10.5" fill="#1F2933" />

      <Path d="M0 90 Q90 74 180 86 T360 84 L360 102 L0 102 Z" fill="#FFF9F0" />
    </Svg>
  </View>
);

export const BottomWaveDecoration: React.FC = () => (
  <View style={{ width: '100%', height: 68, marginTop: 8 }}>
    <Svg width="100%" height="100%" viewBox="0 0 360 68" preserveAspectRatio="none">
      <Path d="M0 32 Q90 6 185 30 T360 18 L360 68 L0 68 Z" fill="#DCEFE7" opacity={0.9} />
      <Path d="M0 44 Q120 22 240 42 T360 32 L360 68 L0 68 Z" fill="#B9DFD1" opacity={0.7} />
    </Svg>
  </View>
);
