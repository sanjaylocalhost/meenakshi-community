import React, { useState } from 'react';
import { Modal, Share, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { COLORS, FONTS } from '../../shared/theme';

interface Props {
  visible: boolean;
  bonusPoints: number;
  referralCode: string;
  onClose: () => void;
  onApplyReferral: (code: string) => void;
}

export const LoyaltyRewardsModal: React.FC<Props> = ({
  visible,
  bonusPoints,
  referralCode,
  onClose,
  onApplyReferral,
}) => {
  const [friendCode, setFriendCode] = useState('');
  const [couponMsg, setCouponMsg] = useState('');

  const handleShareReferral = async () => {
    try {
      await Share.share({
        title: 'Join Meenakshi Community',
        message: `Join me on Meenakshi Community! Use my referral code ${referralCode} to earn +150 bonus points and unlock coupons like MEENAKSHI100.`,
      });
    } catch {
      setCouponMsg(`Share your code: ${referralCode}`);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.handle} />

          <View style={styles.heroCard}>
            <Svg width="100%" height={150} viewBox="0 0 300 150">
              <Rect x="0" y="0" width="300" height="150" rx="18" fill="#E8EEFD" />
              <Circle cx="92" cy="64" r="24" fill="#2F43D9" />
              <Circle cx="150" cy="52" r="27" fill="#F2A922" />
              <Circle cx="208" cy="64" r="24" fill="#4F6BED" />
              <Path d="M54 150 C54 106 130 106 130 150 Z" fill="#1E2BA8" />
              <Path d="M110 150 C110 96 190 96 190 150 Z" fill="#F59E0B" />
              <Path d="M170 150 C170 106 246 106 246 150 Z" fill="#2F43D9" />
            </Svg>
            <View style={styles.pointsPill}>
              <Text style={styles.pointsPillText}>{bonusPoints} pts · {referralCode}</Text>
            </View>
          </View>

          <Text style={styles.title}>Loyalty rewards</Text>
          <Text style={styles.subtitle}>Earn points, get discounts on every payment</Text>

          <View style={styles.couponBox}>
            <Text style={styles.couponLabel}>MEMBER COUPON · MEENAKSHI100</Text>
            <Text style={styles.couponDesc}>Get ₹100 off on Gold Savings & Mart orders above ₹1,500</Text>
          </View>

          <View style={styles.applyRow}>
            <TextInput
              style={styles.refInput}
              placeholder="Enter referral or coupon code"
              value={friendCode}
              onChangeText={setFriendCode}
              autoCapitalize="characters"
            />
            <TouchableOpacity
              style={styles.applyBtn}
              onPress={() => {
                if (friendCode.trim()) {
                  onApplyReferral(friendCode.trim());
                  setCouponMsg(`Applied code ${friendCode.trim().toUpperCase()}!`);
                  setFriendCode('');
                }
              }}
            >
              <Text style={styles.applyBtnText}>Apply</Text>
            </TouchableOpacity>
          </View>

          {couponMsg ? <Text style={styles.couponSuccess}>{couponMsg}</Text> : null}

          <TouchableOpacity style={styles.shareRefBtn} onPress={handleShareReferral}>
            <Text style={styles.shareRefText}>Share Referral Code ({referralCode})</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.goldBtn} onPress={onClose}>
            <Text style={styles.goldBtnText}>Done</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(11, 18, 36, 0.85)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, paddingBottom: 26 },
  handle: { width: 42, height: 4.5, backgroundColor: '#CBD5E1', borderRadius: 99, alignSelf: 'center', marginBottom: 16 },
  heroCard: { borderRadius: 18, overflow: 'hidden', position: 'relative', marginBottom: 16 },
  pointsPill: { position: 'absolute', bottom: 10, right: 10, backgroundColor: '#0F172A', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 99 },
  pointsPillText: { color: '#FDE68A', fontWeight: '700', fontSize: 11.5 },
  title: { fontSize: 25, fontWeight: '800', color: COLORS.text, textAlign: 'center' },
  subtitle: { fontSize: 14, color: COLORS.muted, textAlign: 'center', marginTop: 6, marginBottom: 14 },
  couponBox: { backgroundColor: COLORS.amberBg, borderRadius: 14, padding: 12, marginBottom: 14, borderWidth: 1, borderColor: '#FDE68A' },
  couponLabel: { fontSize: 11, fontWeight: '900', color: COLORS.amberText },
  couponDesc: { fontSize: 12.5, color: COLORS.text, fontWeight: '600', marginTop: 2 },
  applyRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  refInput: { flex: 1, borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13, backgroundColor: COLORS.inputBg },
  applyBtn: { backgroundColor: COLORS.primary, borderRadius: 12, paddingHorizontal: 16, justifyContent: 'center' },
  applyBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  goldBtn: { backgroundColor: COLORS.gold, borderRadius: 99, paddingVertical: 14, alignItems: 'center' },
  goldBtnText: { color: COLORS.text, fontWeight: '800', fontSize: 15, fontFamily: FONTS.heading },
  shareRefBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 99,
    paddingVertical: 13,
    alignItems: 'center',
    marginBottom: 10,
  },
  shareRefText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14.5, fontFamily: FONTS.heading },
  couponSuccess: {
    backgroundColor: COLORS.successBg,
    color: COLORS.primaryDark,
    fontWeight: '700',
    fontSize: 12.5,
    padding: 9,
    borderRadius: 10,
    marginBottom: 10,
    textAlign: 'center',
  },
  cancelBtn: { paddingVertical: 12, alignItems: 'center', marginTop: 4 },
  cancelText: { color: COLORS.muted, fontWeight: '700', fontSize: 14.5 },
});
