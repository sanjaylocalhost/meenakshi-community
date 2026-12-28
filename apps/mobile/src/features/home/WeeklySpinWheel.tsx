import React, { useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Svg, { Circle, G, Path, Text as SvgText } from 'react-native-svg';
import { useReduceMotion } from '../../shared/hooks/useReduceMotion';
import { COLORS, FONTS, RADIUS, SHADOWS } from '../../shared/theme';

export interface WonVoucher {
  id: string;
  brand: string;
  offer: string;
  code: string;
  desc: string;
  wonAt: string;
}

interface VoucherSlice {
  brand: string;
  shortLabel: string;
  offer: string;
  code: string;
  desc: string;
  color: string;
  textColor: string;
}

const VOUCHERS: VoucherSlice[] = [
  { brand: 'Puma', shortLabel: 'Puma', offer: 'Flat 50% Off', code: 'PUMA50', desc: 'Footwear & sportswear voucher', color: '#0B6E4F', textColor: '#FFFFFF' },
  { brand: 'Tanishq', shortLabel: 'Tanishq', offer: 'Flat 50% Off', code: 'TANISHQ50', desc: '50% off making charges on gold', color: '#D4A017', textColor: '#1F2933' },
  { brand: 'MyChits', shortLabel: 'MyChits', offer: 'Flat 50% Off', code: 'MYCHITS50', desc: '50% off first chit joining fee', color: '#8E1F3F', textColor: '#FFFFFF' },
  { brand: 'Kuber Gold', shortLabel: 'Kuber', offer: 'Flat 50% Off', code: 'KUBER50', desc: '50% off gold plan processing', color: '#08543C', textColor: '#FFFFFF' },
  { brand: 'Mart Offer', shortLabel: 'Mart', offer: 'Flat 50% Off', code: 'MMART50', desc: 'Meenakshi Mart weekly basket', color: '#EBD391', textColor: '#1F2933' },
  { brand: 'Health Camp', shortLabel: 'Health', offer: 'Free Check', code: 'MHEALTH', desc: 'Free eye & sugar screening pass', color: '#0E8A63', textColor: '#FFFFFF' },
];

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function describeSlice(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

interface Props {
  onWinVoucher?: (voucher: WonVoucher) => void;
}

export const WeeklySpinWheel: React.FC<Props> = ({ onWinVoucher }) => {
  const reduceMotion = useReduceMotion();
  const spinValue = useRef(new Animated.Value(0)).current;
  const totalDeg = useRef(0);
  const lastWinIdx = useRef<number>(-1);

  const [modalOpen, setModalOpen] = useState(false);
  const [spinning, setSpinning] = useState(false);
  const [wonVoucher, setWonVoucher] = useState<VoucherSlice | null>(null);

  const handleSpin = () => {
    if (spinning) return;
    setSpinning(true);
    setWonVoucher(null);

    const count = VOUCHERS.length;
    let winIdx = Math.floor(Math.random() * count);
    // Guarantee every spin lands on a different brand voucher
    if (winIdx === lastWinIdx.current) {
      winIdx = (winIdx + 1) % count;
    }
    lastWinIdx.current = winIdx;

    const sliceAngle = 360 / count;
    const targetCenter = winIdx * sliceAngle + sliceAngle / 2;
    const nextDeg = totalDeg.current + 360 * 5 + (360 - targetCenter - (totalDeg.current % 360));
    totalDeg.current = nextDeg;

    const finishWin = () => {
      const slice = VOUCHERS[winIdx];
      setWonVoucher(slice);
      setSpinning(false);
      onWinVoucher?.({
        id: `v_${Date.now()}`,
        brand: slice.brand,
        offer: slice.offer,
        code: slice.code,
        desc: slice.desc,
        wonAt: new Date().toISOString().slice(0, 10),
      });
    };

    if (reduceMotion) {
      finishWin();
      return;
    }

    Animated.timing(spinValue, {
      toValue: nextDeg,
      duration: 2800,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    }).start(finishWin);
  };

  const rotate = spinValue.interpolate({
    inputRange: [0, 36000],
    outputRange: ['0deg', '36000deg'],
  });

  const cx = 110;
  const cy = 110;
  const r = 102;
  const sliceAngle = 360 / VOUCHERS.length;

  return (
    <>
      {/* Home Banner Card — tap to open pop-up Spin Wheel Modal */}
      <TouchableOpacity
        style={styles.bannerCard}
        activeOpacity={0.9}
        onPress={() => setModalOpen(true)}
      >
        <View style={{ flex: 1, paddingRight: 10 }}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Weekly Offers</Text>
          </View>
          <Text style={styles.bannerTitle}>Lucky Spin & Win Flat 50%</Text>
          <Text style={styles.bannerSub}>
            Puma, Tanishq, MyChits, Kuber Gold & more — saved to Profile!
          </Text>
        </View>
        <View style={styles.openSpinBtn}>
          <Text style={styles.openSpinText}>Spin Now</Text>
        </View>
      </TouchableOpacity>

      {/* Pop-Up Spin Wheel Modal */}
      <Modal visible={modalOpen} animationType="fade" transparent>
        <View style={styles.backdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalTitle}>Weekly Lucky Spin</Text>
                <Text style={styles.modalSub}>Every spin wins a different brand voucher!</Text>
              </View>
              <TouchableOpacity style={styles.closeBtn} onPress={() => setModalOpen(false)}>
                <Text style={styles.closeText}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.wheelStage}>
              <View style={styles.pointer} />
              <Animated.View style={{ transform: [{ rotate }] }}>
                <Svg width={220} height={220} viewBox="0 0 220 220">
                  <G>
                    {VOUCHERS.map((slice, i) => {
                      const start = i * sliceAngle;
                      const end = start + sliceAngle;
                      const mid = start + sliceAngle / 2;
                      const lp = polarToCartesian(cx, cy, 66, mid);
                      return (
                        <G key={slice.code}>
                          <Path
                            d={describeSlice(cx, cy, r, start, end)}
                            fill={slice.color}
                            stroke="#FFFFFF"
                            strokeWidth={2.2}
                          />
                          <SvgText
                            x={lp.x}
                            y={lp.y + 4}
                            fill={slice.textColor}
                            fontSize="12"
                            fontWeight="bold"
                            textAnchor="middle"
                          >
                            {slice.shortLabel}
                          </SvgText>
                        </G>
                      );
                    })}
                    <Circle cx={cx} cy={cy} r={20} fill="#FFFFFF" stroke={COLORS.gold} strokeWidth={3.5} />
                    <Circle cx={cx} cy={cy} r={8} fill={COLORS.primary} />
                  </G>
                </Svg>
              </Animated.View>
            </View>

            {wonVoucher && (
              <View style={styles.wonBox}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.wonTitle}>
                    🎉 {wonVoucher.brand} — {wonVoucher.offer}
                  </Text>
                  <Text style={styles.wonSub}>
                    {wonVoucher.desc} · Saved to your Profile!
                  </Text>
                </View>
                <View style={styles.codePill}>
                  <Text style={styles.codeText}>{wonVoucher.code}</Text>
                </View>
              </View>
            )}

            <TouchableOpacity
              style={[styles.spinActionBtn, spinning && { opacity: 0.7 }]}
              onPress={handleSpin}
              disabled={spinning}
            >
              <Text style={styles.spinActionText}>
                {spinning ? 'Spinning...' : wonVoucher ? 'Spin Again for New Offer' : 'Spin the Wheel'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  bannerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.card,
    padding: 14,
    marginTop: 14,
    borderWidth: 1,
    borderColor: COLORS.gold,
    borderLeftWidth: 4,
    ...SHADOWS.card,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.maroonBg,
    borderRadius: 99,
    paddingHorizontal: 9,
    paddingVertical: 2,
    marginBottom: 5,
  },
  badgeText: { color: COLORS.maroon, fontSize: 11, fontWeight: '700', fontFamily: FONTS.body },
  bannerTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text, fontFamily: FONTS.heading },
  bannerSub: { fontSize: 12.5, color: COLORS.muted, marginTop: 2, lineHeight: 17, fontFamily: FONTS.body },
  openSpinBtn: {
    backgroundColor: COLORS.gold,
    borderRadius: 12,
    paddingHorizontal: 14,
    minHeight: 42,
    justifyContent: 'center',
  },
  openSpinText: { color: COLORS.text, fontWeight: '800', fontSize: 13.5, fontFamily: FONTS.heading },

  backdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.62)', justifyContent: 'center', alignItems: 'center', padding: 18 },
  modalSheet: { width: '100%', maxWidth: 380, backgroundColor: COLORS.canvas, borderRadius: 24, padding: 18, borderWidth: 1.5, borderColor: COLORS.gold },
  modalHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 10 },
  modalTitle: { fontSize: 19, fontWeight: '800', color: COLORS.text, fontFamily: FONTS.heading },
  modalSub: { fontSize: 12.5, color: COLORS.muted, fontFamily: FONTS.body, marginTop: 1 },
  closeBtn: { width: 36, height: 36, borderRadius: 99, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' },
  closeText: { fontSize: 15, fontWeight: '800', color: COLORS.text },
  wheelStage: { alignItems: 'center', justifyContent: 'center', marginVertical: 10, position: 'relative' },
  pointer: { position: 'absolute', top: -4, zIndex: 10, width: 0, height: 0, borderLeftWidth: 10, borderRightWidth: 10, borderTopWidth: 16, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: COLORS.maroon },
  wonBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.amberBg, borderRadius: 14, padding: 12, marginTop: 10, gap: 8, borderWidth: 1, borderColor: '#EBD391' },
  wonTitle: { fontSize: 13.5, fontWeight: '800', color: COLORS.amberText, fontFamily: FONTS.heading },
  wonSub: { fontSize: 11.5, color: COLORS.text, marginTop: 2, fontFamily: FONTS.body },
  codePill: { backgroundColor: COLORS.white, borderWidth: 1.5, borderStyle: 'dashed', borderColor: COLORS.primary, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 },
  codeText: { color: COLORS.primary, fontSize: 12.5, fontWeight: '800', fontFamily: FONTS.heading },
  spinActionBtn: { backgroundColor: COLORS.primary, borderRadius: 14, minHeight: 50, alignItems: 'center', justifyContent: 'center', marginTop: 14, ...SHADOWS.soft },
  spinActionText: { color: '#FFFFFF', fontSize: 15.5, fontWeight: '700', fontFamily: FONTS.heading },
});
