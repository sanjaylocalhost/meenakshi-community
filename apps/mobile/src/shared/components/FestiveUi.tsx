import React, { useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  PressableProps,
  StyleProp,
  StyleSheet,
  Text,
  Vibration,
  View,
  ViewStyle,
} from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useReduceMotion } from '../hooks/useReduceMotion';
import { COLORS, FONTS } from '../theme';

const USE_NATIVE_DRIVER = Platform.OS !== 'web';

/**
 * Subtle lotus / temple-arch decorative SVG pattern intended ONLY for headers and festive banners.
 */
export const LotusHeaderPattern: React.FC<{ opacity?: number; color?: string }> = ({
  opacity = 0.14,
  color = COLORS.gold,
}) => (
  <View pointerEvents="none" style={StyleSheet.absoluteFill}>
    <Svg width="100%" height="100%" viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice">
      {/* Subtle temple-arch scallops along top-right */}
      <Path
        d="M315 20 C330 -5, 360 -5, 375 20 C395 10, 415 35, 395 55 C415 75, 395 100, 375 90"
        stroke={color}
        strokeWidth={1.6}
        fill="none"
        opacity={opacity}
      />
      {/* Left gentle lotus bloom */}
      <Path
        d="M42 155 C28 135, 22 115, 42 98 C62 115, 56 135, 42 155Z"
        fill={color}
        opacity={opacity * 0.65}
      />
      <Path
        d="M42 155 C16 146, 5 128, 12 108 C28 118, 38 134, 42 155Z"
        fill={color}
        opacity={opacity * 0.5}
      />
      <Path
        d="M42 155 C68 146, 79 128, 72 108 C56 118, 46 134, 42 155Z"
        fill={color}
        opacity={opacity * 0.5}
      />
      {/* Right main lotus bloom */}
      <Path
        d="M342 178 C320 148, 314 118, 342 92 C370 118, 364 148, 342 178Z"
        stroke={color}
        strokeWidth={1.6}
        fill="none"
        opacity={opacity * 1.15}
      />
      <Path
        d="M342 178 C306 164, 290 138, 298 110 C320 124, 336 146, 342 178Z"
        stroke={color}
        strokeWidth={1.4}
        fill="none"
        opacity={opacity}
      />
      <Path
        d="M342 178 C378 164, 394 138, 386 110 C364 124, 348 146, 342 178Z"
        stroke={color}
        strokeWidth={1.4}
        fill="none"
        opacity={opacity}
      />
      <Circle cx="342" cy="186" r="4" fill={color} opacity={opacity * 1.1} />
      {/* Minimal corner temple kolam dots */}
      <Circle cx="185" cy="18" r="2.2" fill={color} opacity={opacity * 0.9} />
      <Circle cx="200" cy="12" r="3" fill={color} opacity={opacity} />
      <Circle cx="215" cy="18" r="2.2" fill={color} opacity={opacity * 0.9} />
    </Svg>
  </View>
);

/**
 * Lotus icon that gently rotates / breathes for pull-to-refresh feedback.
 */
export const LotusSpinner: React.FC<{ size?: number; spinning?: boolean; color?: string }> = ({
  size = 28,
  spinning = true,
  color = COLORS.gold,
}) => {
  const reduceMotion = useReduceMotion();
  const rot = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!spinning || reduceMotion) {
      rot.setValue(0);
      pulse.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.parallel([
        Animated.timing(rot, {
          toValue: 1,
          duration: 1800,
          easing: Easing.linear,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.sequence([
          Animated.timing(pulse, {
            toValue: 1.08,
            duration: 900,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
          Animated.timing(pulse, {
            toValue: 0.96,
            duration: 900,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
        ]),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [spinning, reduceMotion, rot, pulse]);

  const spin = rot.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <Animated.View style={{ width: size, height: size, transform: [{ rotate: spin }, { scale: pulse }] }}>
      <Svg width={size} height={size} viewBox="0 0 36 36" fill="none">
        <Path d="M18 4 C13 10, 13 16, 18 22 C23 16, 23 10, 18 4Z" fill={color} />
        <Path d="M18 32 C13 26, 13 20, 18 14 C23 20, 23 26, 18 32Z" fill={COLORS.primary} opacity={0.85} />
        <Path d="M4 18 C10 13, 16 13, 22 18 C16 23, 10 23, 4 18Z" fill={color} opacity={0.85} />
        <Path d="M32 18 C26 13, 20 13, 14 18 C20 23, 26 23, 32 18Z" fill={COLORS.maroon} opacity={0.78} />
        <Circle cx="18" cy="18" r="3.6" fill="#FFFFFF" stroke={color} strokeWidth={1.6} />
      </Svg>
    </Animated.View>
  );
};

/**
 * Tactile pressable button: gently shrinks on press and triggers subtle vibration on mobile.
 * Honors the device's Reduce Motion preference.
 */
interface FestivePressableProps extends Omit<PressableProps, 'style'> {
  style?: StyleProp<ViewStyle>;
  haptic?: boolean;
  scaleTo?: number;
  children: React.ReactNode;
}

export const FestivePressable: React.FC<FestivePressableProps> = ({
  style,
  haptic = false,
  scaleTo = 0.96,
  onPress,
  onPressIn,
  onPressOut,
  disabled,
  children,
  ...rest
}) => {
  const reduceMotion = useReduceMotion();
  const scale = useRef(new Animated.Value(1)).current;

  const flat = StyleSheet.flatten(style) || {};
  const outerStyle: ViewStyle = {};
  const innerStyle: ViewStyle = { ...flat };
  const layoutKeys: Array<keyof ViewStyle> = [
    'flex',
    'flexGrow',
    'flexShrink',
    'flexBasis',
    'width',
    'minWidth',
    'maxWidth',
    'alignSelf',
    'margin',
    'marginTop',
    'marginBottom',
    'marginLeft',
    'marginRight',
    'marginHorizontal',
    'marginVertical',
  ];
  layoutKeys.forEach((k) => {
    if (innerStyle[k] !== undefined) {
      (outerStyle as Record<string, unknown>)[k as string] = innerStyle[k];
      delete (innerStyle as Record<string, unknown>)[k as string];
    }
  });

  const animateTo = (toValue: number) => {
    if (reduceMotion) return;
    Animated.spring(scale, {
      toValue,
      friction: 7,
      tension: 180,
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();
  };

  return (
    <Pressable
      disabled={disabled}
      style={outerStyle}
      onPressIn={(e) => {
        animateTo(scaleTo);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        animateTo(1);
        onPressOut?.(e);
      }}
      onPress={(e) => {
        if (haptic && Platform.OS !== 'web') {
          try {
            Vibration.vibrate(10);
          } catch {
            // ignore vibration errors
          }
        }
        onPress?.(e);
      }}
      {...rest}
    >
      <Animated.View style={[innerStyle, reduceMotion ? undefined : { transform: [{ scale }] }]}>
        {children}
      </Animated.View>
    </Pressable>
  );
};

/**
 * Soft slide-up & fade-in card entrance (250-300 ms). Honors Reduce Motion.
 */
export const SlideUpCard: React.FC<{
  delay?: number;
  duration?: number;
  distance?: number;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}> = ({ delay = 0, duration = 280, distance = 16, style, children }) => {
  const reduceMotion = useReduceMotion();
  const progress = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;

  useEffect(() => {
    if (reduceMotion) {
      progress.setValue(1);
      return;
    }
    const anim = Animated.timing(progress, {
      toValue: 1,
      duration,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: USE_NATIVE_DRIVER,
    });
    anim.start();
    return () => anim.stop();
  }, [delay, duration, progress, reduceMotion]);

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [distance, 0],
  });

  return (
    <Animated.View
      style={[
        style,
        reduceMotion
          ? undefined
          : {
              opacity: progress,
              transform: [{ translateY }],
            },
      ]}
    >
      {children}
    </Animated.View>
  );
};

/**
 * Warm ivory/gold-tinted shimmer loading placeholder. Honors Reduce Motion.
 */
export const ShimmerBox: React.FC<{
  height: number;
  width?: number | string;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
}> = ({ height, width = '100%', borderRadius = 12, style }) => {
  const reduceMotion = useReduceMotion();
  const pulse = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    if (reduceMotion) {
      pulse.setValue(0.7);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 750,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(pulse, {
          toValue: 0.45,
          duration: 750,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse, reduceMotion]);

  return (
    <Animated.View
      style={[
        {
          height,
          width: width as number,
          borderRadius,
          backgroundColor: '#EFE4D1',
          opacity: pulse,
        },
        style,
      ]}
    />
  );
};

/**
 * Small festive confetti burst triggered when a member joins an event.
 * Uses emerald green, temple gold, and kumkum maroon particles.
 */
const CONFETTI_COLORS = [COLORS.gold, COLORS.primary, COLORS.maroon, '#F5C443', '#159A70'];

export const MiniConfettiBurst: React.FC<{ triggerKey: number }> = ({ triggerKey }) => {
  const reduceMotion = useReduceMotion();
  const anim = useRef(new Animated.Value(0)).current;

  const particles = useMemo(
    () =>
      Array.from({ length: 14 }).map((_, i) => {
        const angle = (Math.PI * 2 * i) / 14 + (i % 2 === 0 ? 0.1 : -0.1);
        const radius = 42 + (i % 3) * 18;
        return {
          dx: Math.cos(angle) * radius,
          dy: Math.sin(angle) * radius - 26,
          size: i % 3 === 0 ? 8 : 6,
          color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
          rotate: `${(i % 2 === 0 ? 1 : -1) * 140}deg`,
        };
      }),
    [],
  );

  useEffect(() => {
    if (triggerKey <= 0 || reduceMotion) return;
    anim.setValue(0);
    Animated.timing(anim, {
      toValue: 1,
      duration: 850,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();
  }, [triggerKey, reduceMotion, anim]);

  if (triggerKey <= 0 || reduceMotion) return null;

  return (
    <View pointerEvents="none" style={styles.confettiWrap}>
      {particles.map((p, idx) => {
        const tx = anim.interpolate({ inputRange: [0, 1], outputRange: [0, p.dx] });
        const ty = anim.interpolate({ inputRange: [0, 0.7, 1], outputRange: [0, p.dy, p.dy + 34] });
        const op = anim.interpolate({ inputRange: [0, 0.2, 0.8, 1], outputRange: [0, 1, 1, 0] });
        const rot = anim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', p.rotate] });
        return (
          <Animated.View
            key={idx}
            style={{
              position: 'absolute',
              width: p.size,
              height: p.size,
              borderRadius: idx % 2 === 0 ? p.size / 2 : 2,
              backgroundColor: p.color,
              opacity: op,
              transform: [{ translateX: tx }, { translateY: ty }, { rotate: rot }],
            }}
          />
        );
      })}
    </View>
  );
};

/**
 * Overlapping circular member avatars showing community presence ("25 members are attending").
 */
export interface AvatarItem {
  initials: string;
  bg: string;
}

export const AvatarStack: React.FC<{
  avatars: AvatarItem[];
  label: string;
  lightText?: boolean;
}> = ({ avatars, label, lightText = false }) => (
  <View style={styles.avatarRow}>
    <View style={styles.avatarStack}>
      {avatars.slice(0, 4).map((av, idx) => (
        <View
          key={av.initials + idx}
          style={[
            styles.avatarCircle,
            {
              backgroundColor: av.bg,
              marginLeft: idx === 0 ? 0 : -10,
              zIndex: 10 - idx,
              borderColor: lightText ? 'rgba(255,255,255,0.92)' : COLORS.white,
            },
          ]}
        >
          <Text style={styles.avatarInitials}>{av.initials}</Text>
        </View>
      ))}
    </View>
    <Text
      style={[
        styles.avatarLabel,
        { color: lightText ? '#FFFFFF' : COLORS.text },
      ]}
      numberOfLines={1}
    >
      {label}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  confettiWrap: {
    position: 'absolute',
    right: 60,
    bottom: 26,
    width: 1,
    height: 1,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 50,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  avatarStack: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarCircle: {
    width: 26,
    height: 26,
    borderRadius: 999,
    borderWidth: 1.8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    fontFamily: FONTS.body,
  },
  avatarLabel: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: FONTS.body,
    flexShrink: 1,
  },
});
