import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { ServiceSvgIcon } from '../../shared/components/AppIcons';
import { COLORS } from '../../shared/theme';
import { MobileService } from '../../shared/types';

interface Props {
  services: MobileService[];
  kycVerified: boolean;
  onSelectService: (svc: MobileService) => void;
  onStartKyc: () => void;
}

const GROUPS = [
  {
    title: 'Finance & Wealth',
    slugs: ['chits', 'gold', 'loans', 'pigmy', 'insurance', 'investments'],
  },
  {
    title: 'Bills & Mobility',
    slugs: ['recharge', 'fastag'],
  },
  {
    title: 'Shop & Travel',
    slugs: ['ecommerce', 'travel'],
  },
];

export const ServicesScreen: React.FC<Props> = ({
  services,
  kycVerified,
  onSelectService,
  onStartKyc,
}) => {
  const [searchText, setSearchText] = useState('');

  const filtered = useMemo(
    () =>
      services.filter((s) =>
        `${s.name} ${s.shortDesc} ${s.partner}`.toLowerCase().includes(searchText.trim().toLowerCase()),
      ),
    [services, searchText],
  );

  return (
    <View>
      <Text style={styles.pageHeader}>All services</Text>
      <TextInput
        style={styles.serviceSearch}
        placeholder="Search chits, gold, loans, insurance, shop..."
        placeholderTextColor={COLORS.muted}
        value={searchText}
        onChangeText={setSearchText}
      />

      {GROUPS.map((group) => {
        const items = filtered.filter((s) => group.slugs.includes(s.slug));
        if (items.length === 0) return null;
        return (
          <View key={group.title} style={{ marginBottom: 14 }}>
            <Text style={styles.groupTitle}>{group.title}</Text>
            <View style={styles.grid}>
              {items.map((svc) => (
                <TouchableOpacity
                  key={svc.slug}
                  style={styles.serviceCard}
                  onPress={() => onSelectService(svc)}
                >
                  <View style={styles.serviceIconWrap}>
                    <ServiceSvgIcon slug={svc.slug} size={36} />
                  </View>
                  <Text style={styles.svcName}>{svc.name}</Text>
                  <Text style={styles.svcSub} numberOfLines={2}>
                    {svc.shortDesc}
                  </Text>
                  {svc.requiresKyc && !kycVerified ? (
                    <View style={styles.kycRequiredPill}>
                      <Text style={styles.kycRequiredText}>KYC required</Text>
                    </View>
                  ) : (
                    <View style={styles.readyPill}>
                      <Text style={styles.readyPillText}>
                        {svc.enrolled ? 'Active' : 'Available'}
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );
      })}

      {!kycVerified && (
        <View style={styles.kycBanner}>
          <Text style={styles.kycBannerText}>Complete KYC once to unlock all finance services</Text>
          <TouchableOpacity style={styles.goldStartBtn} onPress={onStartKyc}>
            <Text style={styles.goldStartText}>Start</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  pageHeader: { fontSize: 27, fontWeight: '800', color: COLORS.text, marginBottom: 8, letterSpacing: -0.3 },
  serviceSearch: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 13,
    fontSize: 14.5,
    color: COLORS.text,
    marginBottom: 14,
  },
  groupTitle: { fontSize: 15, fontWeight: '800', color: COLORS.text, marginBottom: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 },
  serviceCard: {
    width: '48%',
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: COLORS.navy,
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  serviceIconWrap: { marginBottom: 12, alignItems: 'flex-start' },
  svcName: { fontSize: 16, fontWeight: '800', color: COLORS.text },
  svcSub: { fontSize: 12.5, color: COLORS.muted, marginTop: 4, lineHeight: 17.5 },
  kycRequiredPill: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.amberBg,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
    marginTop: 10,
  },
  kycRequiredText: { color: COLORS.amberText, fontSize: 11.5, fontWeight: '700' },
  readyPill: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.successBg,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
    marginTop: 10,
  },
  readyPillText: { color: COLORS.success, fontSize: 11.5, fontWeight: '700' },
  kycBanner: {
    backgroundColor: COLORS.navy,
    borderRadius: 20,
    padding: 16,
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  kycBannerText: { flex: 1, color: '#FFFFFF', fontSize: 14.5, fontWeight: '700', lineHeight: 20 },
  goldStartBtn: { backgroundColor: COLORS.gold, borderRadius: 12, paddingHorizontal: 20, paddingVertical: 11 },
  goldStartText: { color: COLORS.text, fontSize: 14.5, fontWeight: '800' },
});
