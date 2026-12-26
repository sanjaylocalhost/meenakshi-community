import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { QrCodeSvg } from '../../shared/components/QrCodeSvg';
import { COLORS } from '../../shared/theme';

interface Props {
  holderName: string;
  membershipNumber: string;
  communityName: string;
  status: string;
  validUntil: string;
  compact?: boolean;
}

export const DigitalMembershipCard: React.FC<Props> = ({
  holderName,
  membershipNumber,
  communityName,
  status,
  compact = false,
}) => {
  const isActive = status.toLowerCase() === 'active';
  const qrPayload = JSON.stringify({
    app: 'Meenakshi Community',
    membershipNumber,
    holderName,
    communityName,
    status,
  });

  return (
    <View style={[styles.card, compact && styles.cardCompact]}>
      <View style={styles.row}>
        <View style={styles.leftCol}>
          <Text style={styles.brand}>MEENAKSHI COMMUNITY DIGITAL ID</Text>
          <Text style={styles.holder} numberOfLines={1}>
            {holderName}
          </Text>
          <Text style={styles.metaLabel}>Membership no.</Text>
          <Text style={styles.metaValue} numberOfLines={1}>
            {membershipNumber}
          </Text>
          <View style={[styles.statusBadge, !isActive && styles.statusBadgePending]}>
            <Text style={[styles.statusText, !isActive && styles.statusTextPending]}>{status}</Text>
          </View>
        </View>

        {!compact && (
          <View style={styles.qrFrame}>
            <QrCodeSvg value={qrPayload} size={86} color={COLORS.navy} />
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.navy,
    borderRadius: 22,
    padding: 20,
    shadowColor: COLORS.navy,
    shadowOpacity: 0.16,
    shadowRadius: 14,
    elevation: 4,
  },
  cardCompact: { padding: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 14 },
  leftCol: { flex: 1 },
  brand: { color: '#9DB8E4', fontSize: 10.5, fontWeight: '700', letterSpacing: 0.7 },
  holder: { color: '#FFFFFF', fontSize: 22, fontWeight: '800', marginTop: 5 },
  metaLabel: { color: '#9DB8E4', fontSize: 12, marginTop: 8, fontWeight: '500' },
  metaValue: { color: '#FFFFFF', fontSize: 15.5, fontWeight: '800', marginTop: 2, letterSpacing: 0.2 },
  statusBadge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.successBg,
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 999,
    marginTop: 10,
  },
  statusBadgePending: { backgroundColor: COLORS.amberBg },
  statusText: { color: COLORS.success, fontSize: 12, fontWeight: '800' },
  statusTextPending: { color: COLORS.amberText },
  qrFrame: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 2, alignItems: 'center', justifyContent: 'center' },
});
