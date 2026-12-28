import React from 'react';
import {
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { MobileUserSession } from '../../core/auth';
import { COLORS, FONTS, RADIUS } from '../../shared/theme';

interface Props {
  visible: boolean;
  session: MobileUserSession;
  onClose: () => void;
  onUpdateKyc: () => void;
  onTransactions: () => void;
  onMembership: () => void;
  onCommunityInfo: () => void;
  onCreateCommunity: () => void;
  onFestivalCalendar: () => void;
  onReferRewards: () => void;
  onSupport: () => void;
  onLanguage: () => void;
}

const SocialIcon: React.FC<{ kind: 'IG' | 'FB' | 'YT' | 'WA' }> = ({ kind }) => {
  if (kind === 'IG') {
    return (
      <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
        <Rect x="3" y="3" width="18" height="18" rx="5" stroke="#8E1F3F" strokeWidth={2} />
        <Circle cx="12" cy="12" r="4" stroke="#8E1F3F" strokeWidth={2} />
        <Circle cx="17.5" cy="6.5" r="1.2" fill="#8E1F3F" />
      </Svg>
    );
  }
  if (kind === 'FB') {
    return (
      <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
        <Circle cx="12" cy="12" r="9.5" stroke="#0B6E4F" strokeWidth={2} />
        <Path d="M13.5 8.5H15V6H13C11.1 6 10 7.2 10 9V11H8V13.5H10V19H12.5V13.5H14.8L15.2 11H12.5V9.3C12.5 8.8 12.8 8.5 13.5 8.5Z" fill="#0B6E4F" />
      </Svg>
    );
  }
  if (kind === 'YT') {
    return (
      <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
        <Rect x="2.5" y="6" width="19" height="12" rx="3.5" stroke="#8E1F3F" strokeWidth={2} />
        <Path d="M10 9.5L15 12L10 14.5V9.5Z" fill="#8E1F3F" />
      </Svg>
    );
  }
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path d="M12 3.5A8.5 8.5 0 0 0 4.6 16.2L3.5 20.5L7.9 19.4A8.5 8.5 0 1 0 12 3.5Z" stroke="#0B6E4F" strokeWidth={2} strokeLinejoin="round" />
      <Path d="M9.5 9.2C10 11.4 12.6 14 14.8 14.5" stroke="#0B6E4F" strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
};

const DrawerItem: React.FC<{
  title: string;
  subtitle: string;
  badge?: string;
  onPress: () => void;
}> = ({ title, subtitle, badge, onPress }) => (
  <TouchableOpacity style={styles.itemRow} onPress={onPress} activeOpacity={0.75}>
    <View style={{ flex: 1 }}>
      <Text style={styles.itemTitle}>{title}</Text>
      <Text style={styles.itemSub}>{subtitle}</Text>
    </View>
    {badge ? (
      <View style={styles.itemBadge}>
        <Text style={styles.itemBadgeText}>{badge}</Text>
      </View>
    ) : (
      <Text style={styles.arrow}>›</Text>
    )}
  </TouchableOpacity>
);

export const HamburgerDrawerModal: React.FC<Props> = ({
  visible,
  session,
  onClose,
  onUpdateKyc,
  onTransactions,
  onMembership,
  onCommunityInfo,
  onCreateCommunity,
  onFestivalCalendar,
  onReferRewards,
  onSupport,
  onLanguage,
}) => {
  const go = (fn: () => void) => {
    onClose();
    fn();
  };

  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={styles.backdrop}>
        <View style={styles.drawer}>
          <View style={styles.drawerHeader}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {(session.fullName || 'M').slice(0, 1).toUpperCase()}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.userName} numberOfLines={1}>
                {session.fullName || 'Community Member'}
              </Text>
              <Text style={styles.userMeta} numberOfLines={1}>
                {session.bonusPoints} bonus pts · {session.hasActiveMembership ? 'Active' : 'Free Tier'}
              </Text>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
            <Text style={styles.catLabel}>Account & Verification</Text>
            <View style={styles.catCard}>
              <DrawerItem
                title="Update KYC"
                subtitle="Verify PAN, Aadhaar & locality"
                badge={session.kycStatus === 'VERIFIED' ? 'Done' : 'Pending'}
                onPress={() => go(onUpdateKyc)}
              />
              <DrawerItem
                title="Upload Profile Photo"
                subtitle="Add or change your member selfie"
                badge="Photo"
                onPress={() => go(onUpdateKyc)}
              />
              <DrawerItem
                title="Transactions & Receipts"
                subtitle="View payment history & invoices"
                onPress={() => go(onTransactions)}
              />
              <DrawerItem
                title="Registration & Membership"
                subtitle="Digital ID card & annual plan"
                onPress={() => go(onMembership)}
              />
            </View>

            <Text style={styles.catLabel}>Community</Text>
            <View style={styles.catCard}>
              <DrawerItem
                title="Community Information"
                subtitle="Committee, guidelines & groups"
                onPress={() => go(onCommunityInfo)}
              />
              <DrawerItem
                title="Create / Follow Community"
                subtitle="Register free local groups"
                onPress={() => go(onCreateCommunity)}
              />
              <DrawerItem
                title="2027 Festival Calendar"
                subtitle="Pongal, Ugadi, Navratri & Deepavali"
                badge="New"
                onPress={() => go(onFestivalCalendar)}
              />
            </View>

            <Text style={styles.catLabel}>Rewards & Coupons</Text>
            <View style={styles.catCard}>
              <DrawerItem
                title="Refer a Friend"
                subtitle={`Share code ${session.referralCode} (+250 pts)`}
                onPress={() => go(onReferRewards)}
              />
              <DrawerItem
                title="Rewards & Coupons"
                subtitle="Apply member coupon codes"
                onPress={() => go(onReferRewards)}
              />
            </View>

            <Text style={styles.catLabel}>Help & Preferences</Text>
            <View style={styles.catCard}>
              <DrawerItem
                title="Help Desk & Support"
                subtitle="Raise tickets & contact admin"
                onPress={() => go(onSupport)}
              />
              <DrawerItem
                title="Language Settings"
                subtitle="Switch app language"
                onPress={() => go(onLanguage)}
              />
            </View>

            <Text style={styles.socialTitle}>Connect with Meenakshi Community</Text>
            <View style={styles.socialRow}>
              {[
                { kind: 'IG' as const, url: 'https://instagram.com' },
                { kind: 'FB' as const, url: 'https://facebook.com' },
                { kind: 'YT' as const, url: 'https://youtube.com' },
                { kind: 'WA' as const, url: 'https://whatsapp.com' },
              ].map((s) => (
                <TouchableOpacity
                  key={s.kind}
                  style={styles.socialBtn}
                  onPress={() => Linking.openURL(s.url).catch(() => {})}
                >
                  <SocialIcon kind={s.kind} />
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>

        <TouchableOpacity style={styles.outside} onPress={onClose} activeOpacity={1} />
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'rgba(15,23,42,0.5)',
  },
  outside: {
    flex: 1,
  },
  drawer: {
    width: '82%',
    maxWidth: 330,
    backgroundColor: COLORS.canvas,
    height: '100%',
  },
  drawerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingTop: 42,
    paddingBottom: 16,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 99,
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: COLORS.primary, fontSize: 18, fontWeight: '800', fontFamily: FONTS.heading },
  userName: { color: '#FFFFFF', fontSize: 15.5, fontWeight: '700', fontFamily: FONTS.heading },
  userMeta: { color: '#FCE7A2', fontSize: 12, fontWeight: '600', fontFamily: FONTS.body, marginTop: 1 },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  scroll: { padding: 14, paddingBottom: 32 },
  catLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginTop: 10,
    marginBottom: 6,
    marginLeft: 4,
    fontFamily: FONTS.body,
  },
  catCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.canvas,
    gap: 8,
  },
  itemTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text, fontFamily: FONTS.heading },
  itemSub: { fontSize: 11.5, color: COLORS.muted, marginTop: 1, fontFamily: FONTS.body },
  itemBadge: {
    backgroundColor: COLORS.amberBg,
    borderRadius: 99,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  itemBadgeText: { color: COLORS.amberText, fontSize: 10.5, fontWeight: '700', fontFamily: FONTS.body },
  arrow: { fontSize: 20, color: COLORS.muted, fontWeight: '600' },
  socialTitle: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
    marginTop: 18,
    marginBottom: 10,
    fontFamily: FONTS.heading,
  },
  socialRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  socialBtn: {
    width: 44,
    height: 44,
    borderRadius: 99,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
