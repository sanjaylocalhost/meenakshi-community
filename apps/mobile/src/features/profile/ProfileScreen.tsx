import React, { useState } from 'react';
import {
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { apiRequest } from '../../core/api';
import { MobileUserSession } from '../../core/auth';
import { useI18n } from '../../core/i18n';
import {
  BellIcon,
  GiftIcon,
  GlobeIcon,
  LocationPinIcon,
  ShieldLockIcon,
  SupportHeadsetIcon,
} from '../../shared/components/AppIcons';
import { COLORS } from '../../shared/theme';
import { LoyaltyEntry, MobileCommunity, SavedAddressItem } from '../../shared/types';
import { WonVoucher } from '../home/WeeklySpinWheel';
import { DigitalMembershipCard } from '../rewards/DigitalMembershipCard';

export type ProfileSection =
  | 'OVERVIEW'
  | 'KYC'
  | 'MEMBERSHIP'
  | 'LOCAL_BUSINESS'
  | 'ADDRESSES'
  | 'NOTIFICATIONS'
  | 'SECURITY';

interface Props {
  session: MobileUserSession;
  profileSection: ProfileSection;
  setProfileSection: (s: ProfileSection) => void;
  communities: MobileCommunity[];
  loyaltyHistory: LoyaltyEntry[];
  addresses: SavedAddressItem[];
  onAddAddress: (addr: Omit<SavedAddressItem, 'id'>) => void;
  onSaveLocalListing: (payload: { occupation: string; locality: string; city: string; pincode: string; bio: string; phone: string }) => void;
  kycPan: string;
  setKycPan: (v: string) => void;
  kycAadhaar: string;
  setKycAadhaar: (v: string) => void;
  kycLocality: string;
  setKycLocality: (v: string) => void;
  kycCity: string;
  setKycCity: (v: string) => void;
  kycPincode: string;
  setKycPincode: (v: string) => void;
  kycMsg: string;
  onSaveKyc: () => void;
  memGateway: 'RAZORPAY' | 'CASHFREE';
  setMemGateway: (g: 'RAZORPAY' | 'CASHFREE') => void;
  memMsg: string;
  onActivateMembership: () => void;
  onOpenRewards: () => void;
  onOpenSupport: () => void;
  onOpenLanguage: () => void;
  onLogout: () => void;
  scanCount?: number;
  savedVouchers?: WonVoucher[];
}

export const ProfileScreen: React.FC<Props> = ({
  session,
  profileSection,
  setProfileSection,
  communities,
  loyaltyHistory,
  addresses,
  onAddAddress,
  onSaveLocalListing,
  kycPan,
  setKycPan,
  kycAadhaar,
  setKycAadhaar,
  kycLocality,
  setKycLocality,
  kycCity,
  setKycCity,
  kycPincode,
  setKycPincode,
  kycMsg,
  onSaveKyc,
  memGateway,
  setMemGateway,
  memMsg,
  onActivateMembership,
  onOpenRewards,
  onOpenSupport,
  onOpenLanguage,
  onLogout,
  scanCount = 0,
  savedVouchers = [],
}) => {
  const { t } = useI18n();

  const [bizOccupation, setBizOccupation] = useState(session.occupation || '');
  const [bizLocality, setBizLocality] = useState(session.locality || kycLocality || 'Jayanagar');
  const [bizCity, setBizCity] = useState(session.city || kycCity || 'Bengaluru');
  const [bizPincode, setBizPincode] = useState(session.pincode || kycPincode || '560011');
  const [bizPhone, setBizPhone] = useState(session.mobile || '+91 98765 43210');
  const [bizBio, setBizBio] = useState('');
  const [bizMsg, setBizMsg] = useState('');

  const [addrLabel, setAddrLabel] = useState('SHOP');
  const [addrLine1, setAddrLine1] = useState('');
  const [addrCity, setAddrCity] = useState('Bengaluru');
  const [addrPin, setAddrPin] = useState('');

  const [smsNotif, setSmsNotif] = useState(true);
  const [waNotif, setWaNotif] = useState(true);
  const [pushNotif, setPushNotif] = useState(true);
  const [pinLock, setPinLock] = useState(false);
  const [aadhaarPhoto, setAadhaarPhoto] = useState('');
  const [panPhoto, setPanPhoto] = useState('');
  const [profilePhoto, setProfilePhoto] = useState('');

  const kycStatusLabel =
    session.kycStatus === 'VERIFIED'
      ? 'KYC verified'
      : session.kycStatus === 'PENDING'
        ? 'KYC pending approval'
        : 'KYC not submitted';

  return (
    <View>
      <Text style={styles.pageHeader}>{t.profile}</Text>

      <DigitalMembershipCard
        holderName={session.fullName}
        membershipNumber={session.hasActiveMembership ? session.membershipNumber : 'FREE TIER'}
        communityName={communities.find((c) => c.joined)?.name || 'Meenakshi Community'}
        status={session.hasActiveMembership ? 'Active' : 'Free Tier'}
        validUntil=""
      />

      <View style={[styles.whiteCard, { marginTop: 14 }]}>
        <Text style={styles.profileName}>{session.fullName}</Text>
        <Text style={styles.profileEmail}>{session.email || session.mobile}</Text>
        <Text style={styles.profileMeta}>
          Code {session.referralCode}{session.locality ? ` · 📍 ${session.locality}` : ''}
        </Text>

        <TouchableOpacity
          style={styles.kycStatusStrip}
          onPress={() => setProfileSection(profileSection === 'KYC' ? 'OVERVIEW' : 'KYC')}
        >
          <Text style={styles.kycStatusLeft}>{kycStatusLabel}</Text>
          <Text style={styles.kycStatusAction}>{t.updateKyc}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.memFeeRow}
          onPress={() => setProfileSection(profileSection === 'MEMBERSHIP' ? 'OVERVIEW' : 'MEMBERSHIP')}
        >
          <Text style={styles.memFeeLabel}>Member registration</Text>
          <Text style={styles.memFeeAmount}>
            {session.hasActiveMembership ? 'Active · ₹2,150' : '₹2,150'}
          </Text>
        </TouchableOpacity>

        <View style={styles.scanStatRow}>
          <Text style={styles.scanStatLabel}>Total QR scans</Text>
          <View style={styles.scanStatBadge}>
            <Text style={styles.scanStatValue}>{scanCount} {scanCount === 1 ? 'scan' : 'scans'}</Text>
          </View>
        </View>
      </View>

      {/* 2x3 Action Grid matching Profile screen design */}
      <View style={styles.tileGrid}>
        <TouchableOpacity style={styles.gridTile} onPress={onOpenRewards}>
          <GiftIcon size={22} color={COLORS.primary} />
          <Text style={styles.gridTileText}>{t.rewards}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.gridTile} onPress={onOpenSupport}>
          <SupportHeadsetIcon size={22} color={COLORS.primary} />
          <Text style={styles.gridTileText}>{t.support}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.gridTile} onPress={onOpenLanguage}>
          <GlobeIcon size={22} color={COLORS.primary} />
          <Text style={styles.gridTileText}>{t.languageHeader}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.gridTile}
          onPress={() => setProfileSection(profileSection === 'NOTIFICATIONS' ? 'OVERVIEW' : 'NOTIFICATIONS')}
        >
          <BellIcon size={22} color={COLORS.primary} />
          <Text style={styles.gridTileText}>{t.notifications}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.gridTile}
          onPress={() => setProfileSection(profileSection === 'ADDRESSES' ? 'OVERVIEW' : 'ADDRESSES')}
        >
          <LocationPinIcon size={22} color={COLORS.primary} />
          <Text style={styles.gridTileText}>{t.savedAddresses}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.gridTile}
          onPress={() => setProfileSection(profileSection === 'SECURITY' ? 'OVERVIEW' : 'SECURITY')}
        >
          <ShieldLockIcon size={22} color={COLORS.primary} />
          <Text style={styles.gridTileText}>{t.security}</Text>
        </TouchableOpacity>
      </View>

      {/* Register My Local Business / Skill for Locality Search */}
      <TouchableOpacity
        style={styles.localBizStrip}
        onPress={() => setProfileSection(profileSection === 'LOCAL_BUSINESS' ? 'OVERVIEW' : 'LOCAL_BUSINESS')}
      >
        <View style={{ flex: 1 }}>
          <Text style={styles.localBizTitle}>List my occupation / shop in Local Search</Text>
          <Text style={styles.localBizSub}>
            {session.occupation ? `${session.occupation} · 📍 ${session.locality || 'Set locality'}` : 'Carpenter, Doctor, Garage, Gold Shop, Insurance...'}
          </Text>
        </View>
        <Text style={styles.kycStatusAction}>Manage</Text>
      </TouchableOpacity>

      {profileSection === 'LOCAL_BUSINESS' && (
        <View style={styles.whiteCard}>
          <Text style={styles.cardHeading}>Local Directory & Locality Listing</Text>
          <Text style={styles.commSubtitle}>
            Members searching on the Home screen in your locality will find your service or shop.
          </Text>
          <Text style={styles.label}>Occupation / Shop Category *</Text>
          <TextInput
            style={styles.input}
            value={bizOccupation}
            onChangeText={setBizOccupation}
            placeholder="e.g. Carpenter, Doctor, Garage, Washing, Gold Shop"
          />
          <View style={styles.row2}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Locality *</Text>
              <TextInput style={styles.input} value={bizLocality} onChangeText={setBizLocality} />
            </View>
            <View style={{ width: 110 }}>
              <Text style={styles.label}>Pincode</Text>
              <TextInput style={styles.input} value={bizPincode} onChangeText={setBizPincode} keyboardType="number-pad" />
            </View>
          </View>
          <View style={styles.row2}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>City</Text>
              <TextInput style={styles.input} value={bizCity} onChangeText={setBizCity} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Contact Phone</Text>
              <TextInput style={styles.input} value={bizPhone} onChangeText={setBizPhone} keyboardType="phone-pad" />
            </View>
          </View>
          <Text style={styles.label}>Service Description</Text>
          <TextInput
            style={styles.input}
            value={bizBio}
            onChangeText={setBizBio}
            placeholder="e.g. Doorstep repair, open 9 AM - 8 PM"
          />
          {bizMsg ? <Text style={styles.successMsg}>{bizMsg}</Text> : null}
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => {
              if (!bizOccupation.trim() || !bizLocality.trim()) return;
              onSaveLocalListing({
                occupation: bizOccupation.trim(),
                locality: bizLocality.trim(),
                city: bizCity.trim(),
                pincode: bizPincode.trim(),
                bio: bizBio.trim(),
                phone: bizPhone.trim(),
              });
              setBizMsg('Saved! You are now searchable in Home Local Search.');
            }}
          >
            <Text style={styles.primaryBtnText}>Save to Local Search</Text>
          </TouchableOpacity>
        </View>
      )}

      {profileSection === 'KYC' && (
        <View style={styles.whiteCard}>
          <Text style={styles.cardHeading}>Update KYC Details</Text>
          <Text style={styles.commSubtitle}>
            Unlocks Chit Funds, Gold Savings, Loans, Pigmy, Insurance & Investments.
          </Text>
          <Text style={styles.label}>PAN Number</Text>
          <TextInput style={styles.input} value={kycPan} onChangeText={setKycPan} autoCapitalize="characters" />
          <Text style={styles.label}>Aadhaar Last 4 Digits</Text>
          <TextInput style={styles.input} value={kycAadhaar} onChangeText={setKycAadhaar} maxLength={4} keyboardType="number-pad" />

          <Text style={styles.label}>Upload Profile, Aadhaar & PAN Photos</Text>
          <TouchableOpacity
            style={[styles.uploadBox, profilePhoto ? styles.uploadBoxDone : undefined]}
            onPress={() => setProfilePhoto(`profile_${Date.now().toString().slice(-4)}.jpg`)}
          >
            <Text style={styles.uploadTitle}>
              {profilePhoto ? 'Profile Photo Attached ✓' : '+ Upload Profile Photo'}
            </Text>
            <Text style={styles.uploadSub}>
              {profilePhoto || 'Clear member selfie / passport photo (JPG/PNG)'}
            </Text>
          </TouchableOpacity>
          <View style={styles.row2}>
            <TouchableOpacity
              style={[styles.uploadBox, aadhaarPhoto ? styles.uploadBoxDone : undefined]}
              onPress={() => setAadhaarPhoto(`aadhaar_${Date.now().toString().slice(-4)}.jpg`)}
            >
              <Text style={styles.uploadTitle}>
                {aadhaarPhoto ? 'Aadhaar Attached ✓' : '+ Aadhaar Photo'}
              </Text>
              <Text style={styles.uploadSub}>
                {aadhaarPhoto || 'Front & Back (JPG/PNG)'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.uploadBox, panPhoto ? styles.uploadBoxDone : undefined]}
              onPress={() => setPanPhoto(`pan_${Date.now().toString().slice(-4)}.jpg`)}
            >
              <Text style={styles.uploadTitle}>
                {panPhoto ? 'PAN Attached ✓' : '+ PAN Card Photo'}
              </Text>
              <Text style={styles.uploadSub}>
                {panPhoto || 'Clear front image'}
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>Locality / Street Address</Text>
          <TextInput style={styles.input} value={kycLocality} onChangeText={setKycLocality} />
          <View style={styles.row2}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>City</Text>
              <TextInput style={styles.input} value={kycCity} onChangeText={setKycCity} />
            </View>
            <View style={{ width: 110 }}>
              <Text style={styles.label}>Pincode</Text>
              <TextInput style={styles.input} value={kycPincode} onChangeText={setKycPincode} keyboardType="number-pad" />
            </View>
          </View>
          {kycMsg ? <Text style={styles.successMsg}>{kycMsg}</Text> : null}
          <TouchableOpacity style={styles.primaryBtn} onPress={onSaveKyc}>
            <Text style={styles.primaryBtnText}>Save & Verify KYC</Text>
          </TouchableOpacity>
        </View>
      )}

      {profileSection === 'MEMBERSHIP' && (
        <View style={styles.whiteCard}>
          <Text style={styles.cardHeading}>Member Registration (₹2,150)</Text>
          <Text style={styles.commSubtitle}>
            Includes QR Digital Membership Card, Member Directory & +300 Bonus Points.
          </Text>
          <View style={styles.feeHighlight}>
            <Text style={{ fontSize: 28, fontWeight: '900', color: COLORS.navy }}>₹2,150</Text>
            <Text style={{ fontSize: 12.5, color: COLORS.muted, fontWeight: '600' }}>
              Annual Membership (incl. 18% GST)
            </Text>
          </View>
          <Text style={styles.label}>Select Payment Gateway</Text>
          <View style={styles.row2}>
            {(['RAZORPAY', 'CASHFREE'] as const).map((gw) => (
              <TouchableOpacity
                key={gw}
                style={[styles.gwChip, memGateway === gw && styles.gwChipActive]}
                onPress={() => setMemGateway(gw)}
              >
                <Text style={{ fontWeight: '700', color: memGateway === gw ? COLORS.navy : COLORS.muted }}>
                  {gw}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          {memMsg ? <Text style={styles.successMsg}>{memMsg}</Text> : null}
          <TouchableOpacity style={styles.primaryBtn} onPress={onActivateMembership}>
            <Text style={styles.primaryBtnText}>
              {session.hasActiveMembership ? 'Renew Membership (₹2,150)' : `Pay ₹2,150 via ${memGateway}`}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {profileSection === 'ADDRESSES' && (
        <View style={styles.whiteCard}>
          <Text style={styles.cardHeading}>{t.savedAddresses}</Text>
          {addresses.map((a) => (
            <View key={a.id} style={styles.addrRow}>
              <Text style={styles.addrLabel}>{a.label}</Text>
              <Text style={styles.commMeta}>{a.line1}, {a.city} - {a.pincode}</Text>
            </View>
          ))}
          <Text style={styles.label}>Add New Locality / Address</Text>
          <View style={styles.row2}>
            <TextInput style={[styles.input, { width: 90 }]} value={addrLabel} onChangeText={setAddrLabel} placeholder="HOME" />
            <TextInput style={[styles.input, { flex: 1 }]} value={addrLine1} onChangeText={setAddrLine1} placeholder="Locality / Street" />
          </View>
          <View style={styles.row2}>
            <TextInput style={[styles.input, { flex: 1 }]} value={addrCity} onChangeText={setAddrCity} placeholder="City" />
            <TextInput style={[styles.input, { width: 110 }]} value={addrPin} onChangeText={setAddrPin} placeholder="Pincode" keyboardType="number-pad" />
          </View>
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => {
              if (!addrLine1.trim()) return;
              onAddAddress({
                label: addrLabel.trim() || 'HOME',
                line1: addrLine1.trim(),
                city: addrCity.trim() || 'Bengaluru',
                pincode: addrPin.trim() || '560001',
                isDefault: false,
              });
              setAddrLine1('');
              setAddrPin('');
            }}
          >
            <Text style={styles.primaryBtnText}>Save Address</Text>
          </TouchableOpacity>
        </View>
      )}

      {profileSection === 'NOTIFICATIONS' && (
        <View style={styles.whiteCard}>
          <Text style={styles.cardHeading}>{t.notifications}</Text>
          {[
            { label: 'SMS Alerts', val: smsNotif, set: setSmsNotif },
            { label: 'WhatsApp Updates', val: waNotif, set: setWaNotif },
            { label: 'Push Alerts', val: pushNotif, set: setPushNotif },
          ].map((pref) => (
            <View key={pref.label} style={styles.prefRow}>
              <Text style={styles.prefLabel}>{pref.label}</Text>
              <Switch
                value={pref.val}
                onValueChange={(v) => {
                  pref.set(v);
                  if (session.accessToken) {
                    apiRequest('/notifications/preferences', {
                      method: 'PATCH',
                      token: session.accessToken,
                      body: { smsEnabled: smsNotif, whatsappEnabled: waNotif, pushEnabled: pushNotif },
                    });
                  }
                }}
              />
            </View>
          ))}
        </View>
      )}

      {profileSection === 'SECURITY' && (
        <View style={styles.whiteCard}>
          <Text style={styles.cardHeading}>{t.security}</Text>
          <View style={styles.prefRow}>
            <Text style={styles.prefLabel}>App PIN Lock</Text>
            <Switch value={pinLock} onValueChange={setPinLock} />
          </View>
          <Text style={styles.commMeta}>
            • 6-digit OTP verification codes are masked by default during login.{'\n'}
            • KYC PAN & Aadhaar data encrypted under DPDP Act compliance.
          </Text>
        </View>
      )}

      <Text style={styles.sectionTitle}>My Offer Vouchers ({savedVouchers.length})</Text>
      {savedVouchers.length === 0 ? (
        <View style={styles.whiteCard}>
          <Text style={styles.commMeta}>
            Spin the Weekly Lucky Wheel on Home to unlock flat 50% brand vouchers!
          </Text>
        </View>
      ) : (
        savedVouchers.map((v) => (
          <View key={v.id} style={styles.voucherCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.voucherBrand}>{v.brand} · {v.offer}</Text>
              <Text style={styles.commMeta}>{v.desc} · {v.wonAt}</Text>
            </View>
            <View style={styles.voucherCodePill}>
              <Text style={styles.voucherCodeText}>{v.code}</Text>
            </View>
          </View>
        ))
      )}

      <Text style={styles.sectionTitle}>Bonus points ledger</Text>
      {loyaltyHistory.map((item) => (
        <View key={item.id} style={styles.ledgerCard}>
          <View style={{ flex: 1, paddingRight: 10 }}>
            <Text style={styles.commTitle}>{item.description}</Text>
            <Text style={styles.commMeta}>{item.date}</Text>
          </View>
          <Text style={[styles.ledgerPoints, { color: item.type === 'EARN' ? COLORS.success : COLORS.danger }]}>
            {item.type === 'EARN' ? `+${item.points}` : `-${item.points}`}
          </Text>
        </View>
      ))}

      <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
        <Text style={styles.logoutBtnText}>{t.logout}</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  pageHeader: { fontSize: 27, fontWeight: '800', color: COLORS.text, marginBottom: 8, letterSpacing: -0.3 },
  whiteCard: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12,
    shadowColor: COLORS.navy,
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  profileName: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  profileEmail: { fontSize: 14, fontWeight: '600', color: COLORS.muted, marginTop: 2 },
  profileMeta: { fontSize: 13, color: COLORS.muted, marginTop: 3 },
  kycStatusStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.amberBg,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 13,
    marginTop: 14,
  },
  kycStatusLeft: { color: COLORS.amberText, fontSize: 14, fontWeight: '700' },
  kycStatusAction: { color: COLORS.navy, fontSize: 14, fontWeight: '800' },
  memFeeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 14, paddingTop: 2 },
  memFeeLabel: { color: COLORS.muted, fontSize: 14, fontWeight: '500' },
  memFeeAmount: { color: COLORS.text, fontSize: 15.5, fontWeight: '800' },
  scanStatRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  scanStatLabel: { color: COLORS.text, fontSize: 14, fontWeight: '600' },
  scanStatBadge: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
  },
  scanStatValue: { color: COLORS.primary, fontSize: 13.5, fontWeight: '800' },
  uploadBox: {
    flex: 1,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: COLORS.primaryBorder,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  uploadBoxDone: {
    borderStyle: 'solid',
    borderColor: COLORS.primary,
    backgroundColor: COLORS.successBg,
  },
  uploadTitle: { color: COLORS.primaryDark, fontSize: 12.5, fontWeight: '700', textAlign: 'center' },
  uploadSub: { color: COLORS.muted, fontSize: 11, marginTop: 2, textAlign: 'center' },
  voucherCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.amberBg,
    borderRadius: 14,
    padding: 13,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#EBD391',
    gap: 10,
  },
  voucherBrand: { fontSize: 14.5, fontWeight: '800', color: COLORS.amberText },
  voucherCodePill: {
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: COLORS.primary,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  voucherCodeText: { color: COLORS.primary, fontSize: 12, fontWeight: '800' },

  tileGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10, marginBottom: 12 },
  gridTile: {
    width: '48%',
    backgroundColor: COLORS.white,
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
    shadowColor: COLORS.navy,
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  gridTileText: { fontSize: 14.5, fontWeight: '800', color: COLORS.text },

  localBizStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primaryLight,
    borderRadius: 18,
    padding: 15,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    marginBottom: 12,
  },
  localBizTitle: { fontSize: 14.5, fontWeight: '800', color: COLORS.text },
  localBizSub: { fontSize: 12, color: COLORS.muted, marginTop: 2 },

  cardHeading: { fontSize: 17, fontWeight: '800', color: COLORS.text, marginBottom: 4 },
  commSubtitle: { fontSize: 13.5, color: COLORS.muted, marginBottom: 10, lineHeight: 19 },
  label: { fontSize: 12.5, fontWeight: '600', color: COLORS.muted, marginBottom: 5, marginTop: 4 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14.5,
    backgroundColor: COLORS.inputBg,
    color: COLORS.text,
    marginBottom: 10,
  },
  row2: { flexDirection: 'row', gap: 10 },
  primaryBtn: { backgroundColor: COLORS.navy, borderRadius: 14, paddingVertical: 14, alignItems: 'center', marginTop: 6 },
  primaryBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 15 },
  successMsg: {
    backgroundColor: COLORS.successBg,
    color: COLORS.success,
    fontWeight: '700',
    fontSize: 12.5,
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
  },
  feeHighlight: { backgroundColor: COLORS.primaryLight, borderRadius: 14, padding: 14, alignItems: 'center', marginBottom: 12 },
  gwChip: { flex: 1, borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, paddingVertical: 11, alignItems: 'center', marginBottom: 10 },
  gwChipActive: { borderColor: COLORS.navy, backgroundColor: COLORS.primaryLight },
  addrRow: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border, marginBottom: 8 },
  addrLabel: { fontSize: 12, fontWeight: '800', color: COLORS.primary },
  prefRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8 },
  prefLabel: { fontSize: 14.5, fontWeight: '700', color: COLORS.text },
  sectionTitle: { fontSize: 18.5, fontWeight: '800', color: COLORS.text, marginTop: 8, marginBottom: 10 },
  ledgerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 10,
  },
  commTitle: { fontSize: 15, fontWeight: '800', color: COLORS.text, lineHeight: 20 },
  commMeta: { fontSize: 12.5, color: COLORS.muted, marginTop: 3, lineHeight: 17 },
  ledgerPoints: { fontWeight: '800', fontSize: 16 },
  logoutBtn: { backgroundColor: COLORS.dangerBg, paddingVertical: 15, borderRadius: 16, alignItems: 'center', marginTop: 8 },
  logoutBtnText: { color: COLORS.danger, fontSize: 16, fontWeight: '800' },
});
