import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { COLORS, FONTS } from '../theme';
import { useReduceMotion } from '../hooks/useReduceMotion';
import {
  CommunityIcon,
  HomeIcon,
  ProfileIcon,
  ServicesIcon,
} from './AppIcons';
import { useI18n } from '../../core/i18n';

export type TabKey = 'Home' | 'Communities' | 'Scan & Pay' | 'Services' | 'Profile';

const TABS: TabKey[] = ['Home', 'Communities', 'Scan & Pay', 'Services', 'Profile'];
const USE_NATIVE_DRIVER = Platform.OS !== 'web';

interface Props {
  activeTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
}

/**
 * Animated Scan & Pay center icon inspired by the user's reference:
 * - Outer glow ring gently expands (sp-glow)
 * - Scan corner brackets wipe out while QR dots wipe in (sp-a / sp-b)
 * - Glowing gold laser line sweeps down and back up (sp-move)
 * - Respects prefers-reduced-motion / OS Reduce Motion
 */
const AnimatedScanOrb: React.FC<{ active: boolean }> = ({ active }) => {
  const reduceMotion = useReduceMotion();
  const cycle = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reduceMotion) {
      cycle.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.timing(cycle, {
        toValue: 1,
        duration: 3200,
        easing: Easing.linear,
        useNativeDriver: false,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [cycle, reduceMotion]);

  // 0..0.10 top, 0.45..0.60 bottom, 0.95..1.00 top
  const lineY = cycle.interpolate({
    inputRange: [0, 0.1, 0.45, 0.6, 0.95, 1],
    outputRange: [0, 0, 30, 30, 0, 0],
  });
  const scanHeight = cycle.interpolate({
    inputRange: [0, 0.1, 0.45, 0.6, 0.95, 1],
    outputRange: [32, 32, 0, 0, 32, 32],
  });
  const qrHeight = cycle.interpolate({
    inputRange: [0, 0.1, 0.45, 0.6, 0.95, 1],
    outputRange: [0, 0, 32, 32, 0, 0],
  });
  const glowScale = cycle.interpolate({
    inputRange: [0, 0.62, 0.75, 1],
    outputRange: [1, 1, 1.18, 1],
  });
  const glowOpacity = cycle.interpolate({
    inputRange: [0, 0.62, 0.75, 1],
    outputRange: [0.35, 0.35, 0.62, 0.35],
  });

  return (
    <View style={styles.scanContainer}>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.scanGlowRing,
          {
            opacity: reduceMotion ? 0.25 : glowOpacity,
            transform: [{ scale: reduceMotion ? 1 : glowScale }],
          },
        ]}
      />
      <View style={[styles.scanTabBadge, active && styles.scanTabBadgeActive]}>
        <View style={styles.svgStage}>
          {/* Scan corner brackets (wipes away) */}
          <Animated.View
            style={[
              styles.clipLayerTop,
              { height: reduceMotion ? 32 : scanHeight },
            ]}
          >
            <Svg width={32} height={32} viewBox="0 0 32 32" fill="none">
              <Path
                d="M3 9V5a2 2 0 012-2h4M23 3h4a2 2 0 012 2v4M29 23v4a2 2 0 01-2 2h-4M9 29H5a2 2 0 01-2-2v-4"
                stroke="#FFFFFF"
                strokeWidth={2.4}
                strokeLinecap="round"
              />
            </Svg>
          </Animated.View>

          {/* QR dots matrix (reveals as laser scans down) */}
          <Animated.View
            style={[
              styles.clipLayerTop,
              { height: reduceMotion ? 0 : qrHeight },
            ]}
          >
            <Svg width={32} height={32} viewBox="0 0 32 32" fill="none">
              <Path
                d="M4 4h0M4 7h0M4 10h0M4 16h0M4 22h0M4 25h0M4 28h0M7 4h0M7 10h0M7 22h0M7 28h0M10 4h0M10 7h0M10 10h0M10 16h0M10 22h0M10 25h0M10 28h0M13 13h0M13 28h0M16 4h0M16 10h0M16 16h0M16 22h0M19 13h0M19 25h0M22 4h0M22 7h0M22 10h0M22 19h0M22 28h0M25 4h0M25 10h0M25 16h0M25 22h0M28 4h0M28 7h0M28 10h0M28 16h0M28 28h0"
                stroke="#FFFFFF"
                strokeWidth={2.4}
                strokeLinecap="round"
              />
            </Svg>
          </Animated.View>

          {/* Sweeping yellow/gold laser line */}
          {!reduceMotion && (
            <Animated.View
              pointerEvents="none"
              style={[
                styles.laserLine,
                { transform: [{ translateY: lineY }] },
              ]}
            />
          )}
        </View>
      </View>
    </View>
  );
};

const TabBarItem: React.FC<{
  tab: TabKey;
  label: string;
  active: boolean;
  onPress: () => void;
}> = ({ tab, label, active, onPress }) => {
  const isScan = tab === 'Scan & Pay';
  const reduceMotion = useReduceMotion();
  const scaleAnim = useRef(new Animated.Value(active ? 1.06 : 1)).current;
  const liftAnim = useRef(new Animated.Value(active ? -2 : 0)).current;
  const pillAnim = useRef(new Animated.Value(active ? 1 : 0)).current;

  useEffect(() => {
    if (reduceMotion) {
      scaleAnim.setValue(1);
      liftAnim.setValue(0);
      pillAnim.setValue(active ? 1 : 0);
      return;
    }
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: active ? 1.06 : 1,
        friction: 6,
        tension: 120,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.spring(liftAnim, {
        toValue: active ? -2 : 0,
        friction: 6,
        tension: 110,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(pillAnim, {
        toValue: active ? 1 : 0,
        duration: 240,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start();
  }, [active, liftAnim, pillAnim, reduceMotion, scaleAnim]);

  if (isScan) {
    return (
      <TouchableOpacity style={styles.tabBtn} activeOpacity={0.85} onPress={onPress}>
        <AnimatedScanOrb active={active} />
        <Text style={[styles.tabText, active && styles.tabTextActive]} numberOfLines={1}>
          {label}
        </Text>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity style={styles.tabBtn} activeOpacity={0.8} onPress={onPress}>
      <Animated.View
        style={[
          styles.activeTopBar,
          {
            opacity: pillAnim,
            transform: [{ scaleX: pillAnim }],
          },
        ]}
      />
      <Animated.View
        style={[
          styles.iconHolder,
          active && styles.iconHolderActive,
          { transform: [{ scale: scaleAnim }, { translateY: liftAnim }] },
        ]}
      >
        {tab === 'Home' ? (
          <HomeIcon size={21} active={active} />
        ) : tab === 'Communities' ? (
          <CommunityIcon size={21} active={active} />
        ) : tab === 'Services' ? (
          <ServicesIcon size={21} active={active} />
        ) : (
          <ProfileIcon size={21} active={active} />
        )}
      </Animated.View>
      <Text style={[styles.tabText, active && styles.tabTextActive]} numberOfLines={1}>
        {label}
      </Text>
    </TouchableOpacity>
  );
};

export const AnimatedTabBar: React.FC<Props> = ({ activeTab, onSelectTab }) => {
  const { t } = useI18n();
  const labelMap: Record<TabKey, string> = {
    Home: t.home,
    Communities: t.communities,
    'Scan & Pay': t.scanPay,
    Services: t.services,
    Profile: t.profile,
  };

  return (
    <View style={styles.tabBar}>
      {TABS.map((tab) => (
        <TabBarItem
          key={tab}
          tab={tab}
          label={labelMap[tab]}
          active={activeTab === tab}
          onPress={() => onSelectTab(tab)}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    flexShrink: 0,
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 6,
    paddingBottom: 9,
    paddingHorizontal: 4,
    alignItems: 'flex-end',
    shadowColor: COLORS.primary,
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 8,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    paddingVertical: 4,
    gap: 3,
    position: 'relative',
  },
  activeTopBar: {
    position: 'absolute',
    top: -6,
    width: 28,
    height: 3.5,
    borderRadius: 99,
    backgroundColor: COLORS.gold,
  },
  iconHolder: {
    width: 38,
    height: 28,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconHolderActive: {
    backgroundColor: COLORS.primaryLight,
  },
  scanContainer: {
    width: 62,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  scanGlowRing: {
    position: 'absolute',
    top: -28,
    width: 66,
    height: 66,
    borderRadius: 999,
    backgroundColor: '#B9DFD1',
  },
  scanTabBadge: {
    position: 'absolute',
    top: -24,
    width: 58,
    height: 58,
    borderRadius: 999,
    backgroundColor: COLORS.primary,
    borderWidth: 3,
    borderColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primary,
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 7,
  },
  scanTabBadgeActive: {
    backgroundColor: COLORS.primaryDark,
    borderColor: COLORS.amberBg,
  },
  svgStage: {
    width: 32,
    height: 32,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  clipLayerTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 32,
    overflow: 'hidden',
  },
  laserLine: {
    position: 'absolute',
    left: -1,
    right: -1,
    top: 0,
    height: 2.5,
    borderRadius: 2,
    backgroundColor: '#FACC15',
    shadowColor: '#FACC15',
    shadowOpacity: 0.95,
    shadowRadius: 5,
    elevation: 4,
  },
  tabText: { fontSize: 11, fontWeight: '600', color: COLORS.muted, fontFamily: FONTS.body },
  tabTextActive: { color: COLORS.primary, fontWeight: '700', fontFamily: FONTS.body },
});
