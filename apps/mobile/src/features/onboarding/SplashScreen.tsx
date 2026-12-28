import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Image,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LotusHeaderPattern } from '../../shared/components/FestiveUi';
import { useReduceMotion } from '../../shared/hooks/useReduceMotion';
import { COLORS, FONTS } from '../../shared/theme';

const USE_NATIVE_DRIVER = Platform.OS !== 'web';

interface Props {
  onFinish: () => void;
}

export const SplashScreen: React.FC<Props> = ({ onFinish }) => {
  const reduceMotion = useReduceMotion();

  const screenOpacity = useRef(new Animated.Value(1)).current;
  const logoOpacity = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;
  const logoScale = useRef(new Animated.Value(reduceMotion ? 1 : 0.72)).current;
  const glowScale = useRef(new Animated.Value(reduceMotion ? 1 : 0.65)).current;
  const glowOpacity = useRef(new Animated.Value(reduceMotion ? 0.3 : 0)).current;
  const titleOpacity = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;
  const titleShift = useRef(new Animated.Value(reduceMotion ? 0 : 22)).current;
  const lineScale = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;
  const subOpacity = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;
  const ringPulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let pulseLoop: Animated.CompositeAnimation | undefined;
    let finished = false;

    const complete = () => {
      if (finished) return;
      finished = true;
      onFinish();
    };

    if (reduceMotion) {
      const timer = setTimeout(complete, 950);
      return () => clearTimeout(timer);
    }

    // Gentle expanding gold aura ring
    pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(ringPulse, {
          toValue: 1,
          duration: 1500,
          easing: Easing.out(Easing.ease),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(ringPulse, {
          toValue: 0,
          duration: 0,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]),
    );
    pulseLoop.start();

    // Entrance sequence: logo & gold glow -> MEENAKSHI COMMUNITY -> gold line -> tagline -> smooth exit
    Animated.sequence([
      Animated.parallel([
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 550,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.spring(logoScale, {
          toValue: 1,
          friction: 6,
          tension: 75,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(glowOpacity, {
          toValue: 0.42,
          duration: 650,
          easing: Easing.out(Easing.ease),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(glowScale, {
          toValue: 1.05,
          duration: 750,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]),
      Animated.parallel([
        Animated.timing(titleOpacity, {
          toValue: 1,
          duration: 460,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(titleShift, {
          toValue: 0,
          duration: 460,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]),
      Animated.parallel([
        Animated.timing(lineScale, {
          toValue: 1,
          duration: 360,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(subOpacity, {
          toValue: 1,
          duration: 420,
          easing: Easing.out(Easing.ease),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]),
      Animated.delay(750),
      Animated.timing(screenOpacity, {
        toValue: 0,
        duration: 320,
        easing: Easing.in(Easing.ease),
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start(({ finished: animDone }) => {
      if (animDone) complete();
    });

    // Safety fallback in case animation callback is interrupted on web
    const safety = setTimeout(complete, 3100);

    return () => {
      clearTimeout(safety);
      pulseLoop?.stop();
    };
  }, [
    glowOpacity,
    glowScale,
    lineScale,
    logoOpacity,
    logoScale,
    onFinish,
    reduceMotion,
    ringPulse,
    screenOpacity,
    subOpacity,
    titleOpacity,
    titleShift,
  ]);

  const pulseScale = ringPulse.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.48],
  });
  const pulseOpacity = ringPulse.interpolate({
    inputRange: [0, 0.4, 1],
    outputRange: [0.4, 0.18, 0],
  });

  return (
    <Animated.View style={[styles.container, { opacity: screenOpacity }]}>
      <LotusHeaderPattern opacity={0.2} color={COLORS.gold} />

      {/* Top subtle temple accent line */}
      <View style={styles.topGoldAccent} />

      <View style={styles.centerContent}>
        {/* Expanding gold halo glow */}
        <View style={styles.logoStage}>
          <Animated.View
            pointerEvents="none"
            style={[
              styles.glowAura,
              {
                opacity: glowOpacity,
                transform: [{ scale: glowScale }],
              },
            ]}
          />
          {!reduceMotion && (
            <Animated.View
              pointerEvents="none"
              style={[
                styles.pulseRing,
                {
                  opacity: pulseOpacity,
                  transform: [{ scale: pulseScale }],
                },
              ]}
            />
          )}

          <Animated.View
            style={[
              styles.logoCircle,
              {
                opacity: logoOpacity,
                transform: [{ scale: logoScale }],
              },
            ]}
          >
            <Image
              source={require('../../assests/MC_logo2.png')}
              style={styles.logoImg}
              resizeMode="contain"
            />
          </Animated.View>
        </View>

        {/* Animated Brand Title */}
        <Animated.View
          style={[
            styles.titleWrap,
            {
              opacity: titleOpacity,
              transform: [{ translateY: titleShift }],
            },
          ]}
        >
          <Text style={styles.brandPrimary}>MEENAKSHI</Text>
          <Text style={styles.brandSecondary}>COMMUNITY</Text>
        </Animated.View>

        {/* Temple Gold Expanding Divider */}
        <Animated.View
          style={[
            styles.goldDivider,
            {
              transform: [{ scaleX: lineScale }],
            },
          ]}
        />

        {/* Warm Community Tagline */}
        <Animated.Text style={[styles.tagline, { opacity: subOpacity }]}>
          Warmth, Culture & Togetherness
        </Animated.Text>
      </View>

      <Animated.View style={[styles.bottomBadge, { opacity: subOpacity }]}>
        <Text style={styles.bottomText}>Our People · Our Heritage · Our Pride</Text>
      </Animated.View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 48,
    paddingHorizontal: 24,
    overflow: 'hidden',
  },
  topGoldAccent: {
    width: 64,
    height: 4,
    borderRadius: 99,
    backgroundColor: COLORS.gold,
    opacity: 0.75,
  },
  centerContent: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  logoStage: {
    width: 184,
    height: 184,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 22,
  },
  glowAura: {
    position: 'absolute',
    width: 164,
    height: 164,
    borderRadius: 999,
    backgroundColor: COLORS.gold,
  },
  pulseRing: {
    position: 'absolute',
    width: 148,
    height: 148,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: '#F6D773',
  },
  logoCircle: {
    width: 132,
    height: 132,
    borderRadius: 34,
    backgroundColor: '#FFFFFF',
    borderWidth: 3,
    borderColor: COLORS.gold,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
    shadowColor: '#042C1F',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 18,
    elevation: 10,
  },
  logoImg: {
    width: '100%',
    height: '100%',
  },
  titleWrap: {
    alignItems: 'center',
  },
  brandPrimary: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '800',
    fontFamily: FONTS.heading,
    letterSpacing: 3.2,
    textAlign: 'center',
  },
  brandSecondary: {
    color: '#FCE7A2',
    fontSize: 19,
    fontWeight: '700',
    fontFamily: FONTS.heading,
    letterSpacing: 5.4,
    marginTop: 2,
    textAlign: 'center',
  },
  goldDivider: {
    width: 104,
    height: 3,
    borderRadius: 99,
    backgroundColor: COLORS.gold,
    marginTop: 16,
    marginBottom: 14,
  },
  tagline: {
    color: 'rgba(255,249,240,0.92)',
    fontSize: 16,
    fontWeight: '500',
    fontFamily: FONTS.body,
    letterSpacing: 0.4,
    textAlign: 'center',
  },
  bottomBadge: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(212,160,23,0.45)',
    backgroundColor: 'rgba(8,84,60,0.55)',
  },
  bottomText: {
    color: '#FFF9F0',
    fontSize: 13.5,
    fontWeight: '600',
    fontFamily: FONTS.body,
    letterSpacing: 0.5,
  },
});
