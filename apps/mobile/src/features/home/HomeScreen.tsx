import React, { useEffect, useMemo, useState } from 'react';
import {
  Image,
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { apiRequest } from '../../core/api';
import { MobileUserSession } from '../../core/auth';
import { formatInr, matchesLocality, normalizeQuery } from '../../core/helpers';
import { useI18n } from '../../core/i18n';
import {
  BellIcon,
  CardIdIcon,
  ChevronDownIcon,
  CommunityIcon,
  GridTilesIcon,
  LocationPinIcon,
  MenuHamburgerIcon,
  PhoneIcon,
  ProfileIcon,
  ScanQrIcon,
  SearchIcon,
  ServiceSvgIcon,
} from '../../shared/components/AppIcons';
import { TabKey } from '../../shared/components/AnimatedTabBar';
import { QrCodeSvg } from '../../shared/components/QrCodeSvg';
import { COLORS } from '../../shared/theme';
import {
  BuySellListing,
  LocalProvider,
  MobileCommunity,
  MobileService,
  ServiceSlug,
} from '../../shared/types';
import {
  DEFAULT_ADS,
  KNOWN_LOCALITIES,
  PromoAd,
  QUICK_LOCAL_SEARCH_CHIPS,
} from './homeData';

interface Props {
  session: MobileUserSession;
  services: MobileService[];
  communities: MobileCommunity[];
  providers: LocalProvider[];
  listings: BuySellListing[];
  ads: PromoAd[];
  selectedLocality: string;
  onChangeLocality: (loc: string) => void;
  onNavigateTab: (tab: TabKey) => void;
  onOpenService: (svc: MobileService) => void;
  onOpenAddCommunity: () => void;
  onOpenEvents: () => void;
  onOpenKyc: () => void;
  onOpenMembershipQr: () => void;
  onOpenRewards: () => void;
  onOpenNotifications: () => void;
  onOpenRegisterMyService: () => void;
}

export const HomeScreen: React.FC<Props> = ({
  session,
  services,
  communities,
  providers,
  listings,
  ads,
  selectedLocality,
  onChangeLocality,
  onNavigateTab,
  onOpenService,
  onOpenAddCommunity,
  onOpenEvents,
  onOpenKyc,
  onOpenMembershipQr,
  onOpenRewards,
  onOpenNotifications,
  onOpenRegisterMyService,
}) => {
  const { t } = useI18n();
  const [searchQuery, setSearchQuery] = useState('');
  const [localityModalOpen, setLocalityModalOpen] = useState(false);
  const [customLocalityInput, setCustomLocalityInput] = useState('');
  const [backendProviders, setBackendProviders] = useState<LocalProvider[]>([]);
  const [contactFeedback, setContactFeedback] = useState('');

  const queryNorm = normalizeQuery(searchQuery);
  const hasActiveFilter = queryNorm.length > 0 || selectedLocality !== 'All Localities';

  useEffect(() => {
    if (!session.accessToken || !hasActiveFilter) {
      setBackendProviders([]);
      return;
    }
    const timer = setTimeout(async () => {
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.set('q', searchQuery.trim());
      if (selectedLocality !== 'All Localities') params.set('locality', selectedLocality);
      const res = await apiRequest<{
        providers?: Array<{
          id: string;
          name: string;
          occupation: string;
          bio?: string;
          locality: string;
          city: string;
          pincode: string;
          community: string;
          mobile: string;
          kycVerified: boolean;
        }>;
      }>(`/members/local-search?${params.toString()}`, { token: session.accessToken });

      if (res?.providers) {
        setBackendProviders(
          res.providers.map((p) => ({
            id: `db-${p.id}`,
            name: p.name,
            occupation: p.occupation,
            category: p.occupation,
            keywords: [p.occupation.toLowerCase(), p.name.toLowerCase(), (p.bio || '').toLowerCase()],
            locality: p.locality,
            city: p.city,
            pincode: p.pincode,
            community: p.community,
            phone: p.mobile || 'Available in Community',
            rating: '4.8',
            kycVerified: p.kycVerified,
            bio: p.bio,
          })),
        );
      }
    }, 280);
    return () => clearTimeout(timer);
  }, [hasActiveFilter, searchQuery, selectedLocality, session.accessToken]);

  const mergedProviders = useMemo(() => {
    const map = new Map<string, LocalProvider>();
    providers.forEach((p) => map.set(p.name.toLowerCase() + p.locality.toLowerCase(), p));
    backendProviders.forEach((p) => map.set(p.name.toLowerCase() + p.locality.toLowerCase(), p));
    return Array.from(map.values());
  }, [providers, backendProviders]);

  const matchedProviders = useMemo(() => {
    return mergedProviders.filter((p) => {
      const locOk = matchesLocality(p.locality, p.city, p.pincode, selectedLocality);
      if (!locOk) return false;
      if (!queryNorm) return true;
      const hay = `${p.name} ${p.occupation} ${p.category} ${p.keywords.join(' ')} ${p.locality} ${p.city} ${p.pincode} ${p.bio || ''}`.toLowerCase();
      return hay.includes(queryNorm);
    });
  }, [mergedProviders, queryNorm, selectedLocality]);

  const matchedServices = useMemo(() => {
    if (!queryNorm) return [];
    return services.filter((s) =>
      `${s.name} ${s.shortDesc} ${s.partner}`.toLowerCase().includes(queryNorm),
    );
  }, [services, queryNorm]);

  const matchedCommunities = useMemo(() => {
    return communities.filter((c) => {
      const locOk = matchesLocality(c.locality, c.city, c.pincode, selectedLocality);
      if (!locOk) return false;
      if (!queryNorm) return selectedLocality !== 'All Localities';
      return `${c.name} ${c.category} ${c.locality} ${c.city} ${c.pincode}`.toLowerCase().includes(queryNorm);
    });
  }, [communities, queryNorm, selectedLocality]);

  const matchedListings = useMemo(() => {
    if (!hasActiveFilter) return [];
    return listings.filter((l) => {
      const locOk = matchesLocality(l.locality, '', '', selectedLocality);
      if (!locOk) return false;
      if (!queryNorm) return true;
      return `${l.title} ${l.category} ${l.description} ${l.locality}`.toLowerCase().includes(queryNorm);
    });
  }, [listings, hasActiveFilter, queryNorm, selectedLocality]);

  const featuredHomeProducts: Array<{ slug: ServiceSlug; label: string }> = [
    { slug: 'chits', label: 'Chit Funds' },
    { slug: 'insurance', label: 'Insure' },
    { slug: 'loans', label: 'Loans' },
    { slug: 'gold', label: 'Gold' },
  ];

  const heroOffer = ads[0] || DEFAULT_ADS[0];
  const membershipQrPayload = JSON.stringify({
    app: 'Meenakshi Community',
    membershipNumber: session.hasActiveMembership ? session.membershipNumber : 'FREE TIER',
    holderName: session.fullName,
    referralCode: session.referralCode,
  });

  const handleAdPress = (ad: PromoAd) => {
    if (ad.targetSlug) {
      const targetSvc = services.find((s) => s.slug === ad.targetSlug);
      if (targetSvc) {
        onOpenService(targetSvc);
        return;
      }
    }
    if (ad.targetTab) {
      onNavigateTab(ad.targetTab);
    }
  };

  const handleContactProvider = (provider: LocalProvider) => {
    const digits = provider.phone.replace(/[^0-9+]/g, '');
    setContactFeedback(`Contact ${provider.name} (${provider.locality}): ${provider.phone}`);
    if (digits.length >= 10) {
      Linking.openURL(`tel:${digits}`).catch(() => {});
    }
  };

  return (
    <View>
      {/* Existing Bright Blue Curved Top Header */}
      <View style={styles.navyHero}>
        <View style={styles.heroTopBar}>
          <View style={styles.heroBrandRow}>
            <TouchableOpacity style={styles.heroIconBtn} onPress={() => onNavigateTab('Services')}>
              <MenuHamburgerIcon size={19} color="#FFFFFF" />
            </TouchableOpacity>
            <View style={styles.heroLogoTile}>
              <Image
                source={require('../../assests/MC_logo2.png')}
                style={styles.heroLogoImg}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.heroBrandText} numberOfLines={1}>
              Meenakshi Community
            </Text>
          </View>

          <View style={styles.heroRightActions}>
            <TouchableOpacity style={styles.heroIconBtn} onPress={onOpenNotifications}>
              <BellIcon size={18} color="#FFFFFF" />
              <View style={styles.heroBellDot} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.heroIconBtn} onPress={() => onNavigateTab('Profile')}>
              <ProfileIcon size={19} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        {/* White Pill Search Bar for Local Providers, Shops, Services & Anything */}
        <View style={styles.heroSearchPill}>
          <SearchIcon size={17} color={COLORS.muted} />
          <TextInput
            style={styles.heroSearchInput}
            placeholder={t.searchPlaceholder}
            placeholderTextColor={COLORS.muted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              style={styles.clearXBtn}
              onPress={() => setSearchQuery('')}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Text style={styles.clearXText}>✕</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={styles.heroSearchActionPill}
            onPress={() => onNavigateTab('Scan & Pay')}
          >
            <ScanQrIcon size={14} color={COLORS.primary} />
            <Text style={styles.heroSearchActionText}>Scan QR</Text>
          </TouchableOpacity>
        </View>

        {/* Locality Selector Strip inside Blue Header */}
        <View style={styles.localityBarRow}>
          <TouchableOpacity
            style={styles.localityPill}
            onPress={() => setLocalityModalOpen(true)}
            activeOpacity={0.85}
          >
            <LocationPinIcon size={14} color="#FFFFFF" />
            <Text style={styles.localityPillText} numberOfLines={1}>
              {selectedLocality === 'All Localities' ? t.allLocalities : selectedLocality}
            </Text>
            <ChevronDownIcon size={14} color="#FFFFFF" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.registerBizPill}
            onPress={onOpenRegisterMyService}
          >
            <Text style={styles.registerBizText}>+ List My Shop / Skill</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.homeBody}>
        {/* Overlapping User Greeting Strip */}
        <View style={styles.userGreetingStrip}>
          <TouchableOpacity
            style={styles.userGreetingLeft}
            onPress={() => onNavigateTab('Profile')}
          >
            <View style={styles.userGreetingAvatar}>
              <ProfileIcon size={19} color={COLORS.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.userGreetingSub}>{t.goodAfternoon}</Text>
              <Text style={styles.userGreetingName} numberOfLines={1}>
                {session.fullName || 'Member'}
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.payOnlinePill} onPress={() => onNavigateTab('Scan & Pay')}>
            <Text style={styles.payOnlineText}>{t.scanPay}</Text>
          </TouchableOpacity>
        </View>

        {/* Quick Search Chips: Carpenter, Doctor, Garage, Washing, Lawyer, Insurance, Gold Shop */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.quickSearchScroll}
        >
          {QUICK_LOCAL_SEARCH_CHIPS.map((chip) => {
            const isActive = queryNorm === chip.query;
            return (
              <TouchableOpacity
                key={chip.label}
                style={[styles.localChip, isActive && styles.localChipActive]}
                onPress={() => setSearchQuery(isActive ? '' : chip.query)}
              >
                <Text style={[styles.localChipText, isActive && styles.localChipTextActive]}>
                  {chip.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {contactFeedback ? (
          <View style={styles.feedbackBanner}>
            <Text style={styles.feedbackText}>{contactFeedback}</Text>
            <TouchableOpacity onPress={() => setContactFeedback('')}>
              <Text style={styles.feedbackDismiss}>✕</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {/* Live Search Results Panel (shown when searching or locality selected) */}
        {hasActiveFilter && (
          <View style={styles.searchResultsWrap}>
            <View style={styles.searchResultsHeader}>
              <Text style={styles.searchResultsTitle}>
                Results {selectedLocality !== 'All Localities' ? `in ${selectedLocality}` : 'near you'}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setSearchQuery('');
                  onChangeLocality('All Localities');
                }}
              >
                <Text style={styles.clearFilterLink}>Clear</Text>
              </TouchableOpacity>
            </View>

            {/* 1. Local Providers / Shops / Professionals */}
            {matchedProviders.length > 0 && (
              <View style={{ marginBottom: 10 }}>
                <Text style={styles.resultGroupLabel}>
                  Local Professionals & Shops ({matchedProviders.length})
                </Text>
                {matchedProviders.map((prov) => (
                  <View key={prov.id} style={styles.providerCard}>
                    <View style={styles.providerBadge}>
                      <Text style={styles.providerBadgeText}>
                        {prov.category.slice(0, 2).toUpperCase()}
                      </Text>
                    </View>
                    <View style={{ flex: 1, paddingRight: 8 }}>
                      <View style={styles.providerTitleRow}>
                        <Text style={styles.providerName} numberOfLines={1}>
                          {prov.name}
                        </Text>
                        {prov.kycVerified && (
                          <View style={styles.verifiedTag}>
                            <Text style={styles.verifiedTagText}>Verified</Text>
                          </View>
                        )}
                      </View>
                      <Text style={styles.providerOcc}>{prov.occupation}</Text>
                      <Text style={styles.providerLoc}>
                        📍 {prov.locality}{prov.city ? `, ${prov.city}` : ''}{prov.pincode ? ` - ${prov.pincode}` : ''}
                      </Text>
                      {prov.bio ? (
                        <Text style={styles.providerBio} numberOfLines={2}>
                          {prov.bio}
                        </Text>
                      ) : null}
                    </View>
                    <TouchableOpacity
                      style={styles.callPillBtn}
                      onPress={() => handleContactProvider(prov)}
                    >
                      <PhoneIcon size={13} color={COLORS.primary} />
                      <Text style={styles.callPillText}>Call</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

            {/* 2. Matching App Services */}
            {matchedServices.length > 0 && (
              <View style={{ marginBottom: 10 }}>
                <Text style={styles.resultGroupLabel}>
                  Platform Services ({matchedServices.length})
                </Text>
                {matchedServices.map((svc) => (
                  <TouchableOpacity
                    key={svc.slug}
                    style={styles.miniResultCard}
                    onPress={() => onOpenService(svc)}
                  >
                    <ServiceSvgIcon slug={svc.slug} size={28} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.miniResultTitle}>{svc.name}</Text>
                      <Text style={styles.miniResultSub} numberOfLines={1}>{svc.shortDesc}</Text>
                    </View>
                    <Text style={styles.miniResultCta}>Open</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* 3. Matching Communities */}
            {matchedCommunities.length > 0 && (
              <View style={{ marginBottom: 10 }}>
                <Text style={styles.resultGroupLabel}>
                  Communities ({matchedCommunities.length})
                </Text>
                {matchedCommunities.map((c) => (
                  <TouchableOpacity
                    key={c.id}
                    style={styles.miniResultCard}
                    onPress={() => onNavigateTab('Communities')}
                  >
                    <CommunityIcon size={24} active />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.miniResultTitle}>{c.name}</Text>
                      <Text style={styles.miniResultSub}>
                        📍 {c.locality}, {c.city} · {c.membersCount} members
                      </Text>
                    </View>
                    <Text style={styles.miniResultCta}>View</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* 4. Matching Buy & Sell */}
            {matchedListings.length > 0 && (
              <View style={{ marginBottom: 6 }}>
                <Text style={styles.resultGroupLabel}>
                  Community Buy & Sell ({matchedListings.length})
                </Text>
                {matchedListings.map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    style={styles.miniResultCard}
                    onPress={() => onNavigateTab('Communities')}
                  >
                    <View style={styles.priceMiniBadge}>
                      <Text style={styles.priceMiniText}>
                        {item.price === 0 ? 'FREE' : formatInr(item.price)}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.miniResultTitle}>{item.title}</Text>
                      <Text style={styles.miniResultSub}>
                        {item.category} · 📍 {item.locality}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {matchedProviders.length === 0 &&
              matchedServices.length === 0 &&
              matchedCommunities.length === 0 &&
              matchedListings.length === 0 && (
                <View style={styles.emptySearchBox}>
                  <Text style={styles.emptySearchTitle}>No matches found yet</Text>
                  <Text style={styles.emptySearchSub}>
                    Try another keyword (carpenter, doctor, garage, washing, lawyer, insurance, gold) or switch locality.
                  </Text>
                  <TouchableOpacity style={styles.emptyAddBtn} onPress={onOpenRegisterMyService}>
                    <Text style={styles.emptyAddBtnText}>Register a Local Service / Business</Text>
                  </TouchableOpacity>
                </View>
              )}
          </View>
        )}

        {/* Membership + QR Card */}
        <View style={styles.floatingMemberCard}>
          <View style={{ flex: 1, paddingRight: 12 }}>
            <View style={styles.amberBadge}>
              <Text style={styles.amberBadgeText}>MeenakshiMember+</Text>
            </View>
            <Text style={styles.memberNoText}>
              {session.hasActiveMembership ? session.membershipNumber : 'FREE TIER'}
            </Text>
            <Text style={styles.memberPtsText}>
              {session.hasActiveMembership ? 'Active' : 'Upgrade ₹2,150'} · {session.bonusPoints} bonus points
            </Text>
          </View>

          <TouchableOpacity style={styles.qrColBtn} onPress={onOpenMembershipQr}>
            <QrCodeSvg value={membershipQrPayload} size={58} color={COLORS.navy} />
            <Text style={styles.viewQrText}>View QR</Text>
          </TouchableOpacity>
        </View>

        {/* 4 Rounded-Square Quick Actions */}
        <View style={styles.quickCard}>
          <TouchableOpacity style={styles.quickItem} onPress={() => onNavigateTab('Scan & Pay')}>
            <View style={styles.quickTile}>
              <ScanQrIcon size={24} color={COLORS.navy} />
            </View>
            <Text style={styles.quickLabel}>Scan & pay{'\n'}anyone</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.quickItem} onPress={onOpenAddCommunity}>
            <View style={styles.quickTile}>
              <CommunityIcon size={25} active />
            </View>
            <Text style={styles.quickLabel}>Add{'\n'}community</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.quickItem} onPress={onOpenKyc}>
            <View style={styles.quickTile}>
              <CardIdIcon size={24} />
            </View>
            <Text style={styles.quickLabel}>{t.updateKyc}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.quickItem} onPress={onOpenRewards}>
            <View style={styles.quickTile}>
              <GridTilesIcon size={22} />
            </View>
            <Text style={styles.quickLabel}>{t.rewards}</Text>
          </TouchableOpacity>
        </View>

        {/* Announcement Card */}
        <TouchableOpacity style={styles.announcementCard} onPress={onOpenEvents} activeOpacity={0.9}>
          <View style={styles.announcementBadge}>
            <Text style={styles.announcementBadgeText}>Announcement</Text>
          </View>
          <Text style={styles.announcementTitle}>Annual community meet, 21 Dec</Text>
          <Text style={styles.announcementSub}>Tap Communities to RSVP.</Text>
        </TouchableOpacity>

        {/* Navy Partner Offer Banner with Gold CTA */}
        <TouchableOpacity
          style={styles.partnerBanner}
          activeOpacity={0.92}
          onPress={() => handleAdPress(heroOffer)}
        >
          <View style={{ flex: 1, paddingRight: 12 }}>
            <View style={styles.amberBadge}>
              <Text style={styles.amberBadgeText}>{heroOffer.tag}</Text>
            </View>
            <Text style={styles.partnerTitle}>{heroOffer.title}</Text>
            <Text style={styles.partnerSub}>{heroOffer.subtitle}</Text>
          </View>
          <TouchableOpacity style={styles.goldApplyBtn} onPress={() => handleAdPress(heroOffer)}>
            <Text style={styles.goldApplyText}>{heroOffer.cta || 'Apply'}</Text>
          </TouchableOpacity>
        </TouchableOpacity>

        {/* Products & Services 4-Tile Row */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>{t.productsServices}</Text>
          <TouchableOpacity onPress={() => onNavigateTab('Services')}>
            <Text style={styles.sectionLink}>{t.seeAll}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.homeProdGrid}>
          {featuredHomeProducts.map((item) => {
            const svc = services.find((s) => s.slug === item.slug);
            return (
              <TouchableOpacity
                key={item.slug}
                style={styles.homeProdTile}
                onPress={() => svc && onOpenService(svc)}
              >
                <ServiceSvgIcon slug={item.slug} size={34} />
                <Text style={styles.homeProdLabel} numberOfLines={1}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Locality Picker Modal */}
      <Modal visible={localityModalOpen} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Your Locality</Text>
              <TouchableOpacity onPress={() => setLocalityModalOpen(false)} style={styles.modalCloseBtn}>
                <Text style={{ fontWeight: '800', color: COLORS.text }}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.customLocRow}>
              <TextInput
                style={styles.customLocInput}
                placeholder="Type locality or pincode (e.g. 560011)"
                placeholderTextColor={COLORS.muted}
                value={customLocalityInput}
                onChangeText={setCustomLocalityInput}
              />
              <TouchableOpacity
                style={styles.customLocApply}
                onPress={() => {
                  if (customLocalityInput.trim()) {
                    onChangeLocality(customLocalityInput.trim());
                    setCustomLocalityInput('');
                    setLocalityModalOpen(false);
                  }
                }}
              >
                <Text style={styles.customLocApplyText}>Apply</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 280 }}>
              <View style={styles.locChipGrid}>
                {KNOWN_LOCALITIES.map((loc) => {
                  const active = selectedLocality === loc;
                  return (
                    <TouchableOpacity
                      key={loc}
                      style={[styles.locOption, active && styles.locOptionActive]}
                      onPress={() => {
                        onChangeLocality(loc);
                        setLocalityModalOpen(false);
                      }}
                    >
                      <Text style={[styles.locOptionText, active && styles.locOptionTextActive]}>
                        {loc}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  navyHero: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 30,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
  },
  heroTopBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  heroBrandRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  heroIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  heroBellDot: {
    position: 'absolute',
    top: 8,
    right: 9,
    width: 7,
    height: 7,
    borderRadius: 99,
    backgroundColor: COLORS.gold,
  },
  heroRightActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  heroLogoTile: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 3,
    overflow: 'hidden',
  },
  heroLogoImg: { width: '100%', height: '100%' },
  heroBrandText: { color: '#FFFFFF', fontSize: 16.5, fontWeight: '800', letterSpacing: -0.2, flexShrink: 1 },
  heroSearchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    paddingLeft: 14,
    paddingRight: 6,
    paddingVertical: 6,
    marginTop: 14,
    gap: 8,
    shadowColor: '#0F172A',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  heroSearchInput: { flex: 1, fontSize: 13.5, color: COLORS.text, paddingVertical: 5 },
  clearXBtn: { paddingHorizontal: 6, paddingVertical: 4 },
  clearXText: { color: COLORS.muted, fontSize: 14, fontWeight: '800' },
  heroSearchActionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  heroSearchActionText: { color: COLORS.primary, fontSize: 12, fontWeight: '800' },
  localityBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    gap: 8,
  },
  localityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    maxWidth: '56%',
  },
  localityPillText: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '700' },
  registerBizPill: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  registerBizText: { color: '#FFFFFF', fontSize: 11.5, fontWeight: '700' },
  homeBody: { paddingHorizontal: 16 },
  userGreetingStrip: {
    marginTop: -16,
    backgroundColor: COLORS.white,
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  userGreetingLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  userGreetingAvatar: {
    width: 38,
    height: 38,
    borderRadius: 999,
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1.5,
    borderColor: '#93C5FD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userGreetingSub: { color: COLORS.muted, fontSize: 11.5, fontWeight: '600' },
  userGreetingName: { color: COLORS.text, fontSize: 15.5, fontWeight: '800' },
  payOnlinePill: {
    backgroundColor: COLORS.primary,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  payOnlineText: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '800' },

  quickSearchScroll: { gap: 8, paddingTop: 12, paddingBottom: 2 },
  localChip: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 999,
    paddingHorizontal: 13,
    paddingVertical: 7,
  },
  localChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  localChipText: { fontSize: 12.5, fontWeight: '700', color: COLORS.text },
  localChipTextActive: { color: '#FFFFFF' },

  feedbackBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.successBg,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 10,
  },
  feedbackText: { color: COLORS.success, fontSize: 12.5, fontWeight: '700', flex: 1 },
  feedbackDismiss: { color: COLORS.success, fontWeight: '800', fontSize: 14, paddingLeft: 8 },

  searchResultsWrap: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 14,
    marginTop: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: COLORS.navy,
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
  searchResultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  searchResultsTitle: { fontSize: 15.5, fontWeight: '800', color: COLORS.text },
  clearFilterLink: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
  resultGroupLabel: { fontSize: 12, fontWeight: '800', color: COLORS.muted, marginBottom: 8, textTransform: 'uppercase' },
  providerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.canvas,
    borderRadius: 16,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  providerBadge: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  providerBadgeText: { fontSize: 13, fontWeight: '800', color: COLORS.primary },
  providerTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  providerName: { fontSize: 14.5, fontWeight: '800', color: COLORS.text, flexShrink: 1 },
  verifiedTag: { backgroundColor: COLORS.successBg, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 99 },
  verifiedTagText: { color: COLORS.success, fontSize: 10, fontWeight: '800' },
  providerOcc: { fontSize: 12.5, fontWeight: '700', color: COLORS.primaryDark, marginTop: 2 },
  providerLoc: { fontSize: 11.5, color: COLORS.muted, marginTop: 2 },
  providerBio: { fontSize: 11.5, color: COLORS.muted, marginTop: 3, lineHeight: 16 },
  callPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 99,
  },
  callPillText: { color: COLORS.primary, fontSize: 12, fontWeight: '800' },
  miniResultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.canvas,
    borderRadius: 14,
    padding: 11,
    marginBottom: 7,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  miniResultTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  miniResultSub: { fontSize: 12, color: COLORS.muted, marginTop: 1 },
  miniResultCta: { fontSize: 12.5, fontWeight: '800', color: COLORS.primary },
  priceMiniBadge: {
    backgroundColor: COLORS.amberBg,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
  },
  priceMiniText: { fontSize: 11.5, fontWeight: '800', color: COLORS.amberText },
  emptySearchBox: { alignItems: 'center', paddingVertical: 14 },
  emptySearchTitle: { fontSize: 15, fontWeight: '800', color: COLORS.text },
  emptySearchSub: { fontSize: 12.5, color: COLORS.muted, textAlign: 'center', marginTop: 4, lineHeight: 18 },
  emptyAddBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 99,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginTop: 12,
  },
  emptyAddBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 12.5 },

  floatingMemberCard: {
    marginTop: 12,
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: COLORS.navy,
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 4,
  },
  amberBadge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.amberBg,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  amberBadgeText: { color: COLORS.amberText, fontSize: 12, fontWeight: '800' },
  memberNoText: { color: COLORS.text, fontSize: 17.5, fontWeight: '800', marginTop: 10 },
  memberPtsText: { color: COLORS.muted, fontSize: 13.5, marginTop: 3, fontWeight: '500' },
  qrColBtn: { alignItems: 'center' },
  viewQrText: { color: COLORS.accent, fontSize: 12.5, fontWeight: '700', marginTop: 2 },

  quickCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: COLORS.white,
    borderRadius: 22,
    paddingVertical: 16,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: 14,
    shadowColor: COLORS.navy,
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  quickItem: { flex: 1, alignItems: 'center' },
  quickTile: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  quickLabel: { fontSize: 12, fontWeight: '600', color: COLORS.text, textAlign: 'center', lineHeight: 16 },

  announcementCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 16,
    marginTop: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.gold,
    shadowColor: COLORS.navy,
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  announcementBadge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
  },
  announcementBadgeText: { color: COLORS.primary, fontSize: 11.5, fontWeight: '800' },
  announcementTitle: { fontSize: 16.5, fontWeight: '800', color: COLORS.text, marginTop: 8 },
  announcementSub: { fontSize: 13, color: COLORS.muted, marginTop: 3 },

  partnerBanner: {
    backgroundColor: COLORS.navy,
    borderRadius: 22,
    padding: 18,
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: COLORS.navy,
    shadowOpacity: 0.14,
    shadowRadius: 12,
    elevation: 3,
  },
  partnerTitle: { color: '#FFFFFF', fontSize: 16.5, fontWeight: '800', lineHeight: 22, marginTop: 10 },
  partnerSub: { color: 'rgba(226,232,240,0.86)', fontSize: 12.5, lineHeight: 18, marginTop: 5 },
  goldApplyBtn: { backgroundColor: COLORS.gold, borderRadius: 14, paddingHorizontal: 18, paddingVertical: 11 },
  goldApplyText: { color: COLORS.text, fontSize: 14.5, fontWeight: '800' },

  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 18,
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 18.5, fontWeight: '800', color: COLORS.text },
  sectionLink: { fontSize: 14, fontWeight: '700', color: COLORS.accent },
  homeProdGrid: { flexDirection: 'row', gap: 9 },
  homeProdTile: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.navy,
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  homeProdLabel: { fontSize: 12, fontWeight: '700', color: COLORS.text, marginTop: 8, textAlign: 'center' },

  modalBackdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.55)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 28,
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  modalTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  modalCloseBtn: { padding: 8, backgroundColor: '#F1F5F9', borderRadius: 99 },
  customLocRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  customLocInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13.5,
    backgroundColor: COLORS.inputBg,
    color: COLORS.text,
  },
  customLocApply: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  customLocApplyText: { color: '#FFFFFF', fontWeight: '800', fontSize: 13 },
  locChipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  locOption: {
    backgroundColor: COLORS.canvas,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  locOptionActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  locOptionText: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  locOptionTextActive: { color: '#FFFFFF' },
});
