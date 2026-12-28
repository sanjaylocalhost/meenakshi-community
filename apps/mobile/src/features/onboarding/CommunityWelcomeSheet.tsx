import React, { useState } from 'react';
import {
  Image,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { COLORS, FONTS, RADIUS, SHADOWS } from '../../shared/theme';

interface Props {
  visible: boolean;
  userName: string;
  onSaveOccupation?: (occupation: string) => void;
  onContinue: () => void;
}

const OCCUPATION_CHOICES = [
  'Battery',
  'GST / Auditor',
  'IT Solutions',
  'Wholesale',
  'Helpers / Cleaners',
  'Decoration',
  'Accountant',
  'Designers',
  'Clothes',
  'Hardware',
  'Interiors',
  'Painter',
  'Furniture',
  'Carpenter',
  'Doctor',
];

export const CommunityWelcomeSheet: React.FC<Props> = ({
  visible,
  userName,
  onSaveOccupation,
  onContinue,
}) => {
  const [checkedIn, setCheckedIn] = useState(false);
  const [selectedOcc, setSelectedOcc] = useState('');

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.heading}>Select Community / Group (1)</Text>

          <View style={styles.groupCard}>
            <View style={styles.groupLogoBox}>
              <Image
                source={require('../../assests/MC_logo2.png')}
                style={styles.groupLogo}
                resizeMode="contain"
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.groupTitle}>MEENAKSHI COMMUNITY</Text>
              <View style={styles.statusRow}>
                <Text style={styles.statusLabel}>Membership -</Text>
                <View style={styles.approvedBadge}>
                  <Text style={styles.approvedText}>Approved</Text>
                </View>
              </View>
            </View>
            <View style={styles.checkCircle}>
              <Text style={styles.checkMark}>✓</Text>
            </View>
          </View>

          <View style={styles.checkinCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.checkinTitle}>
                Namaskara, {userName.split(' ')[0] || 'Member'}!
              </Text>
              <Text style={styles.checkinSub}>
                Say today's Shubhodaya to keep your community streak going.
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.checkinBtn, checkedIn && styles.checkinBtnDone]}
              onPress={() => setCheckedIn(true)}
            >
              <Text style={[styles.checkinBtnText, checkedIn && styles.checkinBtnTextDone]}>
                {checkedIn ? 'Done ✓' : 'Check In'}
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.occLabel}>Your Occupation / Business (optional)</Text>
          <View style={styles.occGrid}>
            {OCCUPATION_CHOICES.map((occ) => {
              const active = selectedOcc === occ;
              return (
                <TouchableOpacity
                  key={occ}
                  style={[styles.occChip, active && styles.occChipActive]}
                  onPress={() => {
                    setSelectedOcc(occ);
                    onSaveOccupation?.(occ);
                  }}
                >
                  <Text style={[styles.occChipText, active && styles.occChipTextActive]}>
                    {occ}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity style={styles.continueBtn} onPress={onContinue}>
            <Text style={styles.continueText}>Continue to Home</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.52)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 28,
  },
  handle: {
    width: 42,
    height: 4,
    borderRadius: 99,
    backgroundColor: '#D6CBB7',
    alignSelf: 'center',
    marginBottom: 14,
  },
  heading: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 16,
    fontFamily: FONTS.heading,
  },
  groupCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1.5,
    borderColor: COLORS.primaryBorder,
    borderRadius: RADIUS.card,
    padding: 14,
    gap: 12,
  },
  groupLogoBox: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.gold,
    padding: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  groupLogo: { width: '100%', height: '100%' },
  groupTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
    fontFamily: FONTS.heading,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  statusLabel: {
    fontSize: 13,
    color: COLORS.muted,
    fontFamily: FONTS.body,
  },
  approvedBadge: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: 99,
    paddingHorizontal: 9,
    paddingVertical: 2,
  },
  approvedText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '700',
    fontFamily: FONTS.body,
  },
  checkCircle: {
    width: 28,
    height: 28,
    borderRadius: 99,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkMark: { color: '#FFFFFF', fontWeight: '800', fontSize: 15 },
  checkinCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.canvas,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    marginTop: 14,
    gap: 10,
  },
  checkinTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    fontFamily: FONTS.heading,
  },
  checkinSub: {
    fontSize: 12.5,
    color: COLORS.muted,
    marginTop: 2,
    lineHeight: 17,
    fontFamily: FONTS.body,
  },
  checkinBtn: {
    backgroundColor: COLORS.maroon,
    borderRadius: 12,
    paddingHorizontal: 14,
    minHeight: 40,
    justifyContent: 'center',
  },
  checkinBtnDone: {
    backgroundColor: COLORS.primary,
  },
  checkinBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
    fontFamily: FONTS.body,
  },
  checkinBtnTextDone: {
    color: '#FFFFFF',
  },
  continueBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.button,
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    ...SHADOWS.soft,
  },
  continueText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    fontFamily: FONTS.heading,
  },
  occLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 14,
    marginBottom: 8,
    fontFamily: FONTS.heading,
  },
  occGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  occChip: {
    backgroundColor: COLORS.canvas,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 99,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  occChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  occChipText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: COLORS.text,
    fontFamily: FONTS.body,
  },
  occChipTextActive: {
    color: '#FFFFFF',
  },
});
