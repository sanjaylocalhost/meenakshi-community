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
import { COLORS } from '../theme';
import {
  CommunityIcon,
  HomeIcon,
  ProfileIcon,
  ScanQrIcon,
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

const TabBarItem: React.FC<{
  tab: TabKey;
  label: string;
  active: boolean;
  onPress: () => void;
}> = ({ tab, label, active, onPress }) => {
  const isScan = tab === 'Scan & Pay';
  const scaleAnim = useRef(new Animated.Value(active ? 1.08 : 1)).current;
  const liftAnim = useRef(new Animated.Value(active ? -3 : 0)).current;
  const pillAnim = useRef(new Animated.Value(active ? 1 : 0)).current;
  const pulseAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: active ? (isScan ? 1.08 : 1.12) : 1,
        friction: 5,
        tension: 120,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.spring(liftAnim, {
        toValue: active ? (isScan ? -4 : -3) : 0,
        friction: 6,
        tension: 110,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(pillAnim, {
        toValue: active ? 1 : 0,
        duration: 220,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start();
  }, [active, isScan, liftAnim, pillAnim, scaleAnim]);

  useEffect(() => {
    if (!isScan) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1800,
          easing: Easing.out(Easing.ease),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 0,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [isScan, pulseAnim]);

  const pulseScale = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.32],
  });
  const pulseOpacity = pulseAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.35, 0.14, 0],
  });

  if (isScan) {
    return (
      <TouchableOpacity style={styles.tabBtn} activeOpacity={0.85} onPress={onPress}>
        <View style={styles.scanContainer}>
          <Animated.View
            pointerEvents="none"
            style={[
              styles.scanPulseRing,
              {
                transform: [{ scale: pulseScale }],
                opacity: pulseOpacity,
              },
            ]}
          />
          <Animated.View
            style={[
              styles.scanTabBadge,
              active && styles.scanTabBadgeActive,
              { transform: [{ scale: scaleAnim }, { translateY: liftAnim }] },
            ]}
          >
            <ScanQrIcon size={23} color="#FFFFFF" />
          </Animated.View>
        </View>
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
    paddingVertical: 2,
    gap: 3,
    position: 'relative',
  },
  activeTopBar: {
    position: 'absolute',
    top: -6,
    width: 26,
    height: 3,
    borderRadius: 99,
    backgroundColor: COLORS.primary,
  },
  iconHolder: {
    width: 36,
    height: 28,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconHolderActive: {
    backgroundColor: COLORS.primaryLight,
  },
  scanContainer: {
    width: 56,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  scanPulseRing: {
    position: 'absolute',
    top: -22,
    width: 54,
    height: 54,
    borderRadius: 999,
    backgroundColor: '#60A5FA',
  },
  scanTabBadge: {
    position: 'absolute',
    top: -22,
    width: 54,
    height: 54,
    borderRadius: 999,
    backgroundColor: COLORS.primary,
    borderWidth: 3.5,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primary,
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  scanTabBadgeActive: {
    backgroundColor: COLORS.primaryDark,
  },
  tabText: { fontSize: 11, fontWeight: '600', color: COLORS.muted },
  tabTextActive: { color: COLORS.primary, fontWeight: '800' },
});
