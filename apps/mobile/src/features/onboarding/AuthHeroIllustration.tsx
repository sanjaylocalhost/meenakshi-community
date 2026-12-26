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

export const MailSvgIcon: React.FC<{ size?: number; color?: string }> = ({ size = 18, color = '#64748B' }) => (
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

export const UserPlusSvgIcon: React.FC<{ size?: number; color?: string }> = ({ size = 17, color = '#64748B' }) => (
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
  <View style={{ width: '100%', height: 112, overflow: 'hidden', marginTop: 4 }}>
    <Svg width="100%" height="112" viewBox="0 0 360 112" preserveAspectRatio="xMidYMax slice">
      <Rect x="10" y="34" width="32" height="78" rx="4" fill="#E6EEFA" />
      <Rect x="48" y="18" width="38" height="94" rx="4" fill="#DCE7F9" />
      <Rect x="94" y="42" width="28" height="70" rx="4" fill="#E8F0FC" />
      <Rect x="234" y="30" width="34" height="82" rx="4" fill="#E6EEFA" />
      <Rect x="274" y="14" width="42" height="98" rx="4" fill="#DCE7F9" />
      <Rect x="322" y="40" width="30" height="72" rx="4" fill="#E8F0FC" />

      <Circle cx="26" cy="84" r="14" fill="#34D399" opacity={0.85} />
      <Circle cx="42" cy="90" r="12" fill="#10B981" opacity={0.85} />
      <Circle cx="332" cy="84" r="14" fill="#34D399" opacity={0.85} />
      <Circle cx="316" cy="90" r="12" fill="#10B981" opacity={0.85} />

      <Path d="M86 112 C86 80 120 80 120 112 Z" fill="#1D63EC" />
      <Circle cx="103" cy="66" r="11" fill="#1E293B" />
      <Path d="M118 112 C118 82 150 82 150 112 Z" fill="#8B5CF6" />
      <Circle cx="134" cy="70" r="10.5" fill="#334155" />
      <Path d="M148 112 C148 76 190 76 190 112 Z" fill="#FCD34D" />
      <Circle cx="169" cy="62" r="11.5" fill="#0F172A" />
      <Path d="M188 112 C188 82 222 82 222 112 Z" fill="#F43F5E" />
      <Circle cx="205" cy="70" r="10.5" fill="#1E293B" />
      <Path d="M220 112 C220 78 258 78 258 112 Z" fill="#0EA5E9" />
      <Circle cx="239" cy="65" r="11" fill="#0F172A" />

      <Path d="M0 100 Q90 82 180 96 T360 94 L360 112 L0 112 Z" fill="#F5F8FE" />
    </Svg>
  </View>
);

export const BottomWaveDecoration: React.FC = () => (
  <View style={{ width: '100%', height: 78, marginTop: 8 }}>
    <Svg width="100%" height="100%" viewBox="0 0 360 72" preserveAspectRatio="none">
      <Path d="M0 36 Q90 6 185 32 T360 20 L360 72 L0 72 Z" fill="#DCE9FC" opacity={0.78} />
      <Path d="M0 48 Q120 24 240 44 T360 36 L360 72 L0 72 Z" fill="#C7DDFB" opacity={0.62} />
    </Svg>
  </View>
);
