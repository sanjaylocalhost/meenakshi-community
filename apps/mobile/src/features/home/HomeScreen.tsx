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
import {
  AvatarStack,
  FestivePressable,
  LotusHeaderPattern,
  LotusSpinner,
  MiniConfettiBurst,
  ShimmerBox,
  SlideUpCard,
} from '../../shared/components/FestiveUi';
import { QrCodeSvg } from '../../shared/components/QrCodeSvg';
import {
  COLORS,
  FESTIVAL_THEMES,
  FONTS,
  FestivalKey,
  RADIUS,
  SHADOWS,
  SPACING,
} from '../../shared/theme';
import {
  BuySellListing,
  LocalProvider,
  MobileCommunity,
  MobileService,
  ServiceSlug,
} from '../../shared/types';
import {
  ATTENDING_AVATARS,
  COMMUNITY_WISHES,
  DEFAULT_ADS,
  HOME_ANNOUNCEMENTS,
  KNOWN_LOCALITIES,
  PromoAd,
  QUICK_LOCAL_SEARCH_CHIPS,
  YEARLY_MONTH_CALENDAR,
} from './homeData';
import { FestivalCalendarModal } from './FestivalCalendarModal';
import { HamburgerDrawerModal } from './HamburgerDrawerModal';
import { NearbyMapModal } from './NearbyMapModal';
import { WeeklySpinWheel, WonVoucher } from './WeeklySpinWheel';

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
  onOpenSupport?: () => void;
  onOpenLanguage?: () => void;
  onWinVoucher?: (voucher: WonVoucher) => void;
  isRefreshing?: boolean;
  onTriggerRefresh?: () => void;
}

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

const FESTIVAL_ORDER: FestivalKey[] = ['PONGAL', 'REPUBLIC_DAY', 'UGADI', 'NAVRATRI', 'DEEPAVALI'];

const SEARCH_PLACEHOLDERS = [
  'Search carpenter, plumber...',
  'Search doctor, clinic, lawyer...',
  'Search gold shop, garage...',
];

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
  onOpenSupport,
  onOpenLanguage,
  onWinVoucher,
  isRefreshing = false,
  onTriggerRefresh,
}) => {
  const { t } = useI18n();
  const [searchQuery, setSearchQuery] = useState('');
  const [localityModalOpen, setLocalityModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [selectedMonthIdx, setSelectedMonthIdx] = useState(new Date().getMonth());
  const [customLocalityInput, setCustomLocalityInput] = useState('');
  const [backendProviders, setBackendProviders] = useState<LocalProvider[]>([]);
  const [contactFeedback, setContactFeedback] = useState('');

  // Festive & community warmth state
  const [festivalKey, setFestivalKey] = useState<FestivalKey>('PONGAL');
  const [rsvpedFestivals, setRsvpedFestivals] = useState<Record<FestivalKey, boolean>>({
    PONGAL: false,
    REPUBLIC_DAY: false,
    UGADI: false,
    NAVRATRI: false,
    DEEPAVALI: false,
  });
  const [confettiTick, setConfettiTick] = useState(0);
  const [wishedIds, setWishedIds] = useState<Record<string, boolean>>({});
  const [initialLoading, setInitialLoading] = useState(true);
  const [typedPlaceholder, setTypedPlaceholder] = useState(SEARCH_PLACEHOLDERS[0]);

  // Smooth typewriter cycling through 3 search placeholders
  useEffect(() => {
    let phraseIdx = 0;
    let charIdx = 0;
    let deleting = false;
    let timer: ReturnType<typeof setTimeout>;

    const tick = () => {
      const phrase = SEARCH_PLACEHOLDERS[phraseIdx];
      if (!deleting) {
        charIdx += 1;
        setTypedPlaceholder(phrase.slice(0, charIdx));
        if (charIdx >= phrase.length) {
          deleting = true;
          timer = setTimeout(tick, 1400);
          return;
        }
        timer = setTimeout(tick, 65);
      } else {
        charIdx -= 1;
        setTypedPlaceholder(phrase.slice(0, Math.max(0, charIdx)));
        if (charIdx <= 0) {
          deleting = false;
          phraseIdx = (phraseIdx + 1) % SEARCH_PLACEHOLDERS.length;
          timer = setTimeout(tick, 280);
          return;
        }
        timer = setTimeout(tick, 32);
      }
    };

    timer = setTimeout(tick, 350);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setInitialLoading(false), 550);
    return () => clearTimeout(timer);
  }, []);

  const activeFestival = FESTIVAL_THEMES[festivalKey];
  const isJoinedFestival = rsvpedFestivals[festivalKey];
  const attendingCount = 25 + (isJoinedFestival ? 1 : 0);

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
    { slug: 'insurance', label: 'Insurance' },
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

  const handleJoinFestival = () => {
    setRsvpedFestivals((prev) => {
      const nextVal = !prev[festivalKey];
      if (nextVal) {
        setConfettiTick((k) => k + 1);
      }
      return { ...prev, [festivalKey]: nextVal };
    });
  };

  const memberFirstName = (session.fullName || 'Member').trim().split(' ')[0];
  const timeGreeting = getTimeGreeting();

  return (
    <View style={styles.root}>
      {/* Emerald Header with Subtle Lotus / Temple-Inspired Pattern ONLY in header */}
      <View style={styles.emeraldHeader}>
        <LotusHeaderPattern opacity={0.18} color={COLORS.gold} />

        <View style={styles.headerTopRow}>
          <View style={styles.brandRow}>
            <FestivePressable
              style={styles.headerIconBtn}
              onPress={() => setDrawerOpen(true)}
              accessibilityLabel="Open community menu"
            >
              <MenuHamburgerIcon size={21} color="#FFFFFF" />
            </FestivePressable>

            <View style={styles.logoFrame}>
              <Image
                source={require('../../assests/MC_logo2.png')}
                style={styles.logoImg}
                resizeMode="contain"
              />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.brandTitle} numberOfLines={1}>
                Meenakshi Community
              </Text>
              <Text style={styles.brandTagline} numberOfLines={1}>
                Together in culture & care
              </Text>
            </View>
          </View>

          <View style={styles.headerActions}>
            {onTriggerRefresh && (
              <FestivePressable
                style={styles.headerIconBtn}
                onPress={onTriggerRefresh}
                accessibilityLabel="Refresh community feed"
              >
                <LotusSpinner size={22} spinning={isRefreshing} color={COLORS.gold} />
              </FestivePressable>
            )}
            <FestivePressable
              style={styles.headerIconBtn}
              onPress={onOpenNotifications}
              accessibilityLabel="Notifications"
            >
              <BellIcon size={21} color="#FFFFFF" />
              <View style={styles.bellDot} />
            </FestivePressable>
          </View>
        </View>

        {/* Warm Search Pill with Typewriter Placeholders */}
        <View style={styles.searchPill}>
          <SearchIcon size={17} color={COLORS.muted} />
          <TextInput
            style={styles.searchInput}
            placeholder={typedPlaceholder || 'Search...'}
            placeholderTextColor={COLORS.muted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              style={styles.clearBtn}
              onPress={() => setSearchQuery('')}
              accessibilityLabel="Clear search"
            >
              <Text style={styles.clearBtnText}>✕</Text>
            </TouchableOpacity>
          )}
          <FestivePressable
            style={styles.scanQuickPill}
            onPress={() => onNavigateTab('Scan & Pay')}
            accessibilityLabel="Scan QR to pay"
          >
            <ScanQrIcon size={17} color={COLORS.primary} />
            <Text style={styles.scanQuickText}>Scan</Text>
          </FestivePressable>
        </View>

        {/* Locality Selector & List Shop */}
        <View style={styles.localityRow}>
          <FestivePressable
            style={styles.localityPill}
            onPress={() => setLocalityModalOpen(true)}
            accessibilityLabel="Choose your locality"
          >
            <LocationPinIcon size={16} color={COLORS.gold} />
            <Text style={styles.localityText} numberOfLines={1}>
              {selectedLocality === 'All Localities' ? t.allLocalities : selectedLocality}
            </Text>
            <ChevronDownIcon size={16} color="#FFFFFF" />
          </FestivePressable>

          <FestivePressable
            style={styles.listShopPill}
            onPress={onOpenRegisterMyService}
          >
            <Text style={styles.listShopText}>+ List My Shop</Text>
          </FestivePressable>
        </View>
      </View>

      {/* Pull-to-refresh Lotus Indicator */}
      {isRefreshing && (
        <View style={styles.refreshStrip}>
          <LotusSpinner size={24} spinning color={COLORS.gold} />
          <Text style={styles.refreshStripText}>Refreshing community updates...</Text>
        </View>
      )}

      <View style={styles.body}>
        {/* Warm Time-Aware Greeting Card */}
        <SlideUpCard delay={0} style={styles.greetingCard}>
          <TouchableOpacity
            style={styles.greetingLeft}
            onPress={() => onNavigateTab('Profile')}
            activeOpacity={0.85}
          >
            <View style={styles.greetingAvatar}>
              <Text style={styles.greetingAvatarText}>
                {memberFirstName.slice(0, 1).toUpperCase()}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.greetingTitle} numberOfLines={1}>
                {timeGreeting}, {memberFirstName}
              </Text>
              <Text style={styles.greetingSub} numberOfLines={1}>
                {session.locality ? `${session.locality} · ` : ''}Welcome back to our family
              </Text>
            </View>
          </TouchableOpacity>

          <FestivePressable
            style={styles.greetingPtsBadge}
            onPress={onOpenRewards}
            accessibilityLabel="View bonus points"
          >
            <Text style={styles.greetingPtsValue}>{session.bonusPoints}</Text>
            <Text style={styles.greetingPtsLabel}>pts</Text>
          </FestivePressable>
        </SlideUpCard>

        {/* Quick Local Search Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsScroll}
        >
          {QUICK_LOCAL_SEARCH_CHIPS.map((chip) => {
            const isActive = queryNorm === chip.query;
            return (
              <FestivePressable
                key={chip.label}
                style={[styles.localChip, isActive && styles.localChipActive]}
                onPress={() => setSearchQuery(isActive ? '' : chip.query)}
              >
                <Text style={[styles.localChipText, isActive && styles.localChipTextActive]}>
                  {chip.label}
                </Text>
              </FestivePressable>
            );
          })}
        </ScrollView>

        {contactFeedback ? (
          <View style={styles.feedbackBanner}>
            <Text style={styles.feedbackText}>{contactFeedback}</Text>
            <TouchableOpacity
              onPress={() => setContactFeedback('')}
              style={styles.feedbackClose}
            >
              <Text style={styles.feedbackDismiss}>✕</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {/* Live Search Results Panel */}
        {hasActiveFilter && (
          <SlideUpCard style={styles.searchResultsCard}>
            <View style={styles.searchResultsHeader}>
              <Text style={styles.searchResultsTitle}>
                Results {selectedLocality !== 'All Localities' ? `in ${selectedLocality}` : 'near you'}
              </Text>
              <TouchableOpacity
                style={styles.clearLinkBtn}
                onPress={() => {
                  setSearchQuery('');
                  onChangeLocality('All Localities');
                }}
              >
                <Text style={styles.clearFilterLink}>Clear</Text>
              </TouchableOpacity>
            </View>

            {matchedProviders.length > 0 && (
              <View style={{ marginBottom: 12 }}>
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
                        {prov.locality}{prov.city ? `, ${prov.city}` : ''}{prov.pincode ? ` - ${prov.pincode}` : ''}
                      </Text>
                    </View>
                    <FestivePressable
                      style={styles.callPillBtn}
                      onPress={() => handleContactProvider(prov)}
                    >
                      <PhoneIcon size={16} color={COLORS.primary} />
                      <Text style={styles.callPillText}>Call</Text>
                    </FestivePressable>
                  </View>
                ))}
              </View>
            )}

            {matchedServices.length > 0 && (
              <View style={{ marginBottom: 12 }}>
                <Text style={styles.resultGroupLabel}>
                  Platform Services ({matchedServices.length})
                </Text>
                {matchedServices.map((svc) => (
                  <FestivePressable
                    key={svc.slug}
                    style={styles.miniResultCard}
                    onPress={() => onOpenService(svc)}
                  >
                    <ServiceSvgIcon slug={svc.slug} size={30} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.miniResultTitle}>{svc.name}</Text>
                      <Text style={styles.miniResultSub} numberOfLines={1}>{svc.shortDesc}</Text>
                    </View>
                    <Text style={styles.miniResultCta}>Open</Text>
                  </FestivePressable>
                ))}
              </View>
            )}

            {matchedCommunities.length > 0 && (
              <View style={{ marginBottom: 12 }}>
                <Text style={styles.resultGroupLabel}>
                  Communities ({matchedCommunities.length})
                </Text>
                {matchedCommunities.map((c) => (
                  <FestivePressable
                    key={c.id}
                    style={styles.miniResultCard}
                    onPress={() => onNavigateTab('Communities')}
                  >
                    <CommunityIcon size={26} active />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.miniResultTitle}>{c.name}</Text>
                      <Text style={styles.miniResultSub}>
                        {c.locality}, {c.city} · {c.membersCount} members
                      </Text>
                    </View>
                    <Text style={styles.miniResultCta}>View</Text>
                  </FestivePressable>
                ))}
              </View>
            )}

            {matchedListings.length > 0 && (
              <View style={{ marginBottom: 6 }}>
                <Text style={styles.resultGroupLabel}>
                  Community Buy & Sell ({matchedListings.length})
                </Text>
                {matchedListings.map((item) => (
                  <FestivePressable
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
                        {item.category} · {item.locality}
                      </Text>
                    </View>
                  </FestivePressable>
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
                    Try another keyword or switch your locality above.
                  </Text>
                  <FestivePressable style={styles.emptyAddBtn} onPress={onOpenRegisterMyService}>
                    <Text style={styles.emptyAddBtnText}>Register a Local Service</Text>
                  </FestivePressable>
                </View>
              )}
          </SlideUpCard>
        )}

        {/* Shimmer placeholders briefly on initial load / refresh */}
        {initialLoading || isRefreshing ? (
          <View style={styles.shimmerWrap}>
            <ShimmerBox height={168} borderRadius={RADIUS.card} />
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <ShimmerBox height={96} borderRadius={RADIUS.card} style={{ flex: 1 }} />
              <ShimmerBox height={96} borderRadius={RADIUS.card} style={{ flex: 1 }} />
            </View>
            <ShimmerBox height={112} borderRadius={RADIUS.card} />
          </View>
        ) : (
          <>
            {/* Festival / Event Banner with Pongal / Navratri / Deepavali Themes */}
            <SlideUpCard delay={60}>
              <View style={styles.festivalThemeRow}>
                {FESTIVAL_ORDER.map((key) => {
                  const theme = FESTIVAL_THEMES[key];
                  const active = key === festivalKey;
                  return (
                    <FestivePressable
                      key={key}
                      style={[
                        styles.festivalChip,
                        active && { backgroundColor: theme.bg, borderColor: theme.bg },
                      ]}
                      onPress={() => setFestivalKey(key)}
                      accessibilityLabel={`Preview ${theme.label} theme`}
                    >
                      <Text
                        style={[
                          styles.festivalChipText,
                          active && styles.festivalChipTextActive,
                        ]}
                        numberOfLines={1}
                        adjustsFontSizeToFit
                      >
                        {theme.label}
                      </Text>
                    </FestivePressable>
                  );
                })}
              </View>

              <View style={[styles.festivalBanner, { backgroundColor: activeFestival.bg }]}>
                <LotusHeaderPattern opacity={0.22} color={COLORS.gold} />
                <MiniConfettiBurst triggerKey={confettiTick} />

                <View style={styles.festivalTopMeta}>
                  <View style={[styles.festivalBadge, { backgroundColor: activeFestival.badgeBg }]}>
                    <Text style={[styles.festivalBadgeText, { color: activeFestival.badgeText }]}>
                      {activeFestival.dateLabel}
                    </Text>
                  </View>
                  <Text style={styles.festivalVenue}>{activeFestival.venue}</Text>
                </View>

                <Text style={styles.festivalGreeting}>{activeFestival.greeting}</Text>
                <Text style={styles.festivalTitle}>{activeFestival.title}</Text>
                <Text style={styles.festivalSubtitle}>{activeFestival.subtitle}</Text>

                <View style={styles.festivalFooter}>
                  <View style={{ flex: 1 }}>
                    <AvatarStack
                      avatars={ATTENDING_AVATARS}
                      label={`${attendingCount} attending`}
                      lightText
                    />
                  </View>

                  <FestivePressable
                    style={[
                      styles.imComingBtn,
                      isJoinedFestival && styles.imComingBtnJoined,
                    ]}
                    onPress={handleJoinFestival}
                    accessibilityLabel={isJoinedFestival ? 'You are attending' : "Join event"}
                  >
                    <Text
                      style={[
                        styles.imComingText,
                        isJoinedFestival && styles.imComingTextJoined,
                      ]}
                    >
                      {isJoinedFestival ? "Going ✓" : activeFestival.ctaLabel}
                    </Text>
                  </FestivePressable>
                </View>
              </View>
            </SlideUpCard>

            {/* Quick Action Icons (Large 48px+ tap targets) */}
            <SlideUpCard delay={120}>
              <Text style={styles.sectionTitle}>Quick Actions</Text>
              <View style={styles.quickGrid}>
                <FestivePressable
                  style={styles.quickCard}
                  onPress={() => onNavigateTab('Scan & Pay')}
                >
                  <View style={styles.quickIconTile}>
                    <ScanQrIcon size={26} color={COLORS.primary} />
                  </View>
                  <Text style={styles.quickLabel}>Scan & Pay</Text>
                </FestivePressable>

                <FestivePressable
                  style={styles.quickCard}
                  onPress={onOpenAddCommunity}
                >
                  <View style={[styles.quickIconTile, { backgroundColor: COLORS.amberBg }]}>
                    <CommunityIcon size={26} active />
                  </View>
                  <Text style={styles.quickLabel}>Add Group</Text>
                </FestivePressable>

                <FestivePressable
                  style={styles.quickCard}
                  onPress={onOpenKyc}
                >
                  <View style={[styles.quickIconTile, { backgroundColor: COLORS.maroonBg }]}>
                    <CardIdIcon size={26} />
                  </View>
                  <Text style={styles.quickLabel}>Update KYC</Text>
                </FestivePressable>

                <FestivePressable
                  style={styles.quickCard}
                  onPress={onOpenRewards}
                >
                  <View style={styles.quickIconTile}>
                    <GridTilesIcon size={24} />
                  </View>
                  <Text style={styles.quickLabel}>Rewards</Text>
                </FestivePressable>
              </View>
            </SlideUpCard>

            {/* Birthday & Anniversary Wishes */}
            <SlideUpCard delay={170}>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionTitle}>Celebrations Today</Text>
                <TouchableOpacity
                  style={styles.sectionLinkBtn}
                  onPress={onOpenEvents}
                >
                  <Text style={styles.sectionLink}>See Events</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.wishList}>
                {COMMUNITY_WISHES.map((wish) => {
                  const wished = Boolean(wishedIds[wish.id]);
                  const isBday = wish.type === 'BIRTHDAY';
                  return (
                    <View
                      key={wish.id}
                      style={[
                        styles.wishCard,
                        { borderLeftColor: isBday ? COLORS.maroon : COLORS.gold },
                      ]}
                    >
                      <View style={[styles.wishAvatar, { backgroundColor: wish.avatarBg }]}>
                        <Text style={styles.wishAvatarText}>{wish.initials}</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <View
                          style={[
                            styles.wishTag,
                            { backgroundColor: isBday ? COLORS.maroonBg : COLORS.amberBg },
                          ]}
                        >
                          <Text
                            style={[
                              styles.wishTagText,
                              { color: isBday ? COLORS.maroon : COLORS.amberText },
                            ]}
                          >
                            {wish.tag}
                          </Text>
                        </View>
                        <Text style={styles.wishName}>{wish.names}</Text>
                        <Text style={styles.wishMsg}>{wish.message}</Text>
                      </View>

                      <FestivePressable
                        style={[styles.wishBtn, wished && styles.wishBtnDone]}
                        onPress={() =>
                          setWishedIds((prev) => ({ ...prev, [wish.id]: true }))
                        }
                      >
                        <Text style={[styles.wishBtnText, wished && styles.wishBtnTextDone]}>
                          {wished ? 'Sent ✓' : 'Wish'}
                        </Text>
                      </FestivePressable>
                    </View>
                  );
                })}
              </View>
            </SlideUpCard>

            {/* Weekly Offers: Spin & Win Vouchers */}
            <SlideUpCard delay={200}>
              <WeeklySpinWheel onWinVoucher={onWinVoucher} />
            </SlideUpCard>

            {/* 2027 Festival Calendar & Refer a Friend / Coupon Cards */}
            <SlideUpCard delay={215}>
              <View style={styles.dualRow}>
                <FestivePressable
                  style={[styles.dualCard, { borderLeftColor: COLORS.maroon }]}
                  onPress={() => setCalendarOpen(true)}
                >
                  <View style={[styles.dualBadge, { backgroundColor: COLORS.maroonBg }]}>
                    <Text style={[styles.dualBadgeText, { color: COLORS.maroon }]}>2027</Text>
                  </View>
                  <Text style={styles.dualTitle}>Festival Calendar</Text>
                  <Text style={styles.dualSub}>Pongal, Ugadi, Navratri & Deepavali</Text>
                </FestivePressable>

                <FestivePressable
                  style={[styles.dualCard, { borderLeftColor: COLORS.gold }]}
                  onPress={onOpenRewards}
                >
                  <View style={[styles.dualBadge, { backgroundColor: COLORS.amberBg }]}>
                    <Text style={[styles.dualBadgeText, { color: COLORS.amberText }]}>+250 pts</Text>
                  </View>
                  <Text style={styles.dualTitle}>Refer & Coupons</Text>
                  <Text style={styles.dualSub}>Invite friends & unlock vouchers</Text>
                </FestivePressable>
              </View>
            </SlideUpCard>

            {/* 2027 Month-by-Month Calendar Strip */}
            <SlideUpCard delay={225}>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionTitle}>2027 Monthly Calendar</Text>
                <TouchableOpacity
                  style={styles.sectionLinkBtn}
                  onPress={() => setCalendarOpen(true)}
                >
                  <Text style={styles.sectionLink}>Full Year</Text>
                </TouchableOpacity>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 7, paddingBottom: 10 }}
              >
                {YEARLY_MONTH_CALENDAR.map((item, idx) => {
                  const active = idx === selectedMonthIdx;
                  return (
                    <TouchableOpacity
                      key={item.month}
                      style={[styles.monthChip, active && styles.monthChipActive]}
                      onPress={() => setSelectedMonthIdx(idx)}
                    >
                      <Text style={[styles.monthChipText, active && styles.monthChipTextActive]}>
                        {item.month}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              <View style={{ gap: 8 }}>
                {YEARLY_MONTH_CALENDAR[selectedMonthIdx].events.map((ev) => {
                  const barColor =
                    ev.tone === 'maroon' ? COLORS.maroon : ev.tone === 'gold' ? COLORS.gold : COLORS.primary;
                  return (
                    <View key={ev.title} style={[styles.monthEventCard, { borderLeftColor: barColor }]}>
                      <View style={[styles.monthDayBox, { backgroundColor: barColor }]}>
                        <Text style={styles.monthDayMonth}>{YEARLY_MONTH_CALENDAR[selectedMonthIdx].month}</Text>
                        <Text style={styles.monthDayNum}>{ev.day}</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.monthEventTitle}>{ev.title}</Text>
                        <Text style={styles.monthEventVenue}>{ev.venue}</Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            </SlideUpCard>

            {/* Latest Announcements */}
            <SlideUpCard delay={220}>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionTitle}>Latest Announcements</Text>
                <TouchableOpacity
                  style={styles.sectionLinkBtn}
                  onPress={onOpenEvents}
                >
                  <Text style={styles.sectionLink}>{t.seeAll}</Text>
                </TouchableOpacity>
              </View>

              <View style={{ gap: 10 }}>
                {HOME_ANNOUNCEMENTS.map((ann) => {
                  const isMaroon = ann.tone === 'maroon';
                  return (
                    <FestivePressable
                      key={ann.id}
                      style={[
                        styles.announcementCard,
                        { borderLeftColor: isMaroon ? COLORS.maroon : COLORS.primary },
                      ]}
                      onPress={onOpenEvents}
                    >
                      <View
                        style={[
                          styles.annBadge,
                          { backgroundColor: isMaroon ? COLORS.maroonBg : COLORS.primaryLight },
                        ]}
                      >
                        <Text
                          style={[
                            styles.annBadgeText,
                            { color: isMaroon ? COLORS.maroon : COLORS.primary },
                          ]}
                        >
                          {ann.badge}
                        </Text>
                      </View>
                      <Text style={styles.annTitle}>{ann.title}</Text>
                      <Text style={styles.annMeta}>{ann.meta}</Text>
                    </FestivePressable>
                  );
                })}
              </View>
            </SlideUpCard>

            {/* Digital Membership & QR Card */}
            <SlideUpCard delay={260} style={styles.memberCard}>
              <View style={{ flex: 1, paddingRight: 12 }}>
                <View style={styles.goldBadge}>
                  <Text style={styles.goldBadgeText}>Meenakshi Member+</Text>
                </View>
                <Text style={styles.memberNoText}>
                  {session.hasActiveMembership ? session.membershipNumber : 'FREE TIER'}
                </Text>
                <Text style={styles.memberSubText}>
                  {session.hasActiveMembership ? 'Active membership' : 'Upgrade ₹2,150/yr'}
                </Text>
                <Text style={styles.memberPtsText}>
                  {session.bonusPoints} bonus points available
                </Text>
              </View>

              <FestivePressable style={styles.qrBtn} onPress={onOpenMembershipQr}>
                <QrCodeSvg value={membershipQrPayload} size={64} color={COLORS.primaryDark} />
                <Text style={styles.viewQrText}>View QR</Text>
              </FestivePressable>
            </SlideUpCard>

            {/* Partner Offer Banner */}
            <SlideUpCard delay={290}>
              <FestivePressable
                style={styles.partnerBanner}
                onPress={() => handleAdPress(heroOffer)}
              >
                <View style={{ flex: 1, paddingRight: 12 }}>
                  <View style={styles.goldBadge}>
                    <Text style={styles.goldBadgeText}>{heroOffer.tag}</Text>
                  </View>
                  <Text style={styles.partnerTitle}>{heroOffer.title}</Text>
                  <Text style={styles.partnerSub}>{heroOffer.subtitle}</Text>
                </View>
                <View style={styles.goldCtaBtn}>
                  <Text style={styles.goldCtaText}>{heroOffer.cta || 'Apply'}</Text>
                </View>
              </FestivePressable>
            </SlideUpCard>

            {/* Community Services */}
            <SlideUpCard delay={310}>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionTitle}>{t.productsServices}</Text>
                <TouchableOpacity
                  style={styles.sectionLinkBtn}
                  onPress={() => onNavigateTab('Services')}
                >
                  <Text style={styles.sectionLink}>{t.seeAll}</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.servicesGrid}>
                {featuredHomeProducts.map((item) => {
                  const svc = services.find((s) => s.slug === item.slug);
                  return (
                    <FestivePressable
                      key={item.slug}
                      style={styles.serviceTile}
                      onPress={() => svc && onOpenService(svc)}
                    >
                      <ServiceSvgIcon slug={item.slug} size={32} />
                      <Text
                        style={styles.serviceLabel}
                        numberOfLines={1}
                        adjustsFontSizeToFit
                      >
                        {item.label}
                      </Text>
                    </FestivePressable>
                  );
                })}
              </View>
            </SlideUpCard>
          </>
        )}
      </View>

      {/* Interactive Nearby Community Map & Locality Picker Modal */}
      <NearbyMapModal
        visible={localityModalOpen}
        selectedLocality={selectedLocality}
        providers={mergedProviders}
        onClose={() => setLocalityModalOpen(false)}
        onSelectLocality={onChangeLocality}
        onFeedback={setContactFeedback}
      />

      {/* Hamburger Categorized Drawer Menu */}
      <HamburgerDrawerModal
        visible={drawerOpen}
        session={session}
        onClose={() => setDrawerOpen(false)}
        onUpdateKyc={onOpenKyc}
        onTransactions={() => onNavigateTab('Scan & Pay')}
        onMembership={onOpenMembershipQr}
        onCommunityInfo={() => onNavigateTab('Communities')}
        onCreateCommunity={onOpenAddCommunity}
        onFestivalCalendar={() => setCalendarOpen(true)}
        onReferRewards={onOpenRewards}
        onSupport={() => (onOpenSupport ? onOpenSupport() : onNavigateTab('Profile'))}
        onLanguage={() => (onOpenLanguage ? onOpenLanguage() : onNavigateTab('Profile'))}
      />

      {/* 2027 Festival Calendar Modal */}
      <FestivalCalendarModal
        visible={calendarOpen}
        onClose={() => setCalendarOpen(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    backgroundColor: COLORS.canvas,
  },
  emeraldHeader: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 28,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
    overflow: 'hidden',
    position: 'relative',
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  headerIconBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  bellDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 99,
    backgroundColor: COLORS.gold,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  logoFrame: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 2,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: COLORS.gold,
  },
  logoImg: { width: '100%', height: '100%' },
  brandTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    fontFamily: FONTS.heading,
    letterSpacing: -0.2,
  },
  brandTagline: {
    color: 'rgba(255,249,240,0.88)',
    fontSize: 11,
    fontFamily: FONTS.body,
    fontWeight: '500',
  },
  searchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.pill,
    paddingLeft: 13,
    paddingRight: 5,
    minHeight: 44,
    marginTop: 12,
    gap: 6,
    ...SHADOWS.card,
  },
  searchInput: {
    flex: 1,
    fontSize: 13.5,
    fontFamily: FONTS.body,
    color: COLORS.text,
    paddingVertical: 7,
  },
  clearBtn: {
    minWidth: 30,
    minHeight: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearBtnText: { color: COLORS.muted, fontSize: 14, fontWeight: '700' },
  scanQuickPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 11,
    minHeight: 34,
    justifyContent: 'center',
  },
  scanQuickText: {
    color: COLORS.primary,
    fontSize: 12.5,
    fontWeight: '700',
    fontFamily: FONTS.body,
  },
  localityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    gap: 8,
  },
  localityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 11,
    minHeight: 36,
    borderRadius: RADIUS.pill,
    flexShrink: 1,
  },
  localityText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '600',
    fontFamily: FONTS.body,
  },
  listShopPill: {
    backgroundColor: 'rgba(255,255,255,0.14)',
    paddingHorizontal: 11,
    minHeight: 36,
    justifyContent: 'center',
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.34)',
  },
  listShopText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
    fontFamily: FONTS.body,
  },
  refreshStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 12,
    backgroundColor: COLORS.amberBg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  refreshStripText: {
    color: COLORS.amberText,
    fontSize: 14,
    fontWeight: '600',
    fontFamily: FONTS.body,
  },

  body: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: 24,
  },

  greetingCard: {
    marginTop: -16,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.card,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    ...SHADOWS.card,
  },
  greetingLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 42,
  },
  greetingAvatar: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1.8,
    borderColor: COLORS.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  greetingAvatarText: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: '700',
    fontFamily: FONTS.heading,
  },
  greetingTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
    fontFamily: FONTS.heading,
  },
  greetingSub: {
    color: COLORS.muted,
    fontSize: 12.5,
    fontFamily: FONTS.body,
    marginTop: 1,
  },
  greetingPtsBadge: {
    backgroundColor: COLORS.amberBg,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
    minHeight: 40,
    minWidth: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#EBD391',
  },
  greetingPtsValue: {
    color: COLORS.amberText,
    fontSize: 14,
    fontWeight: '800',
    fontFamily: FONTS.heading,
  },
  greetingPtsLabel: {
    color: COLORS.amberText,
    fontSize: 10.5,
    fontWeight: '700',
    fontFamily: FONTS.body,
    marginTop: -2,
  },

  chipsScroll: {
    gap: 7,
    paddingTop: 12,
    paddingBottom: 2,
  },
  localChip: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 11,
    minHeight: 33,
    justifyContent: 'center',
  },
  localChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  localChipText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.text,
    fontFamily: FONTS.body,
  },
  localChipTextActive: { color: '#FFFFFF' },

  feedbackBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.successBg,
    borderRadius: RADIUS.card,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginTop: 12,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
  },
  feedbackText: { color: COLORS.primaryDark, fontSize: 15, fontWeight: '600', flex: 1, fontFamily: FONTS.body },
  feedbackClose: { padding: 8 },
  feedbackDismiss: { color: COLORS.primaryDark, fontWeight: '800', fontSize: 16 },

  shimmerWrap: {
    gap: 14,
    marginTop: 16,
  },

  // Festival Theme Switcher & Banner
  festivalThemeRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
    marginBottom: 10,
  },
  festivalChip: {
    flex: 1,
    minHeight: 36,
    paddingHorizontal: 8,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  festivalChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
    fontFamily: FONTS.body,
  },
  festivalChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  festivalBanner: {
    borderRadius: RADIUS.card,
    padding: 15,
    overflow: 'hidden',
    position: 'relative',
    ...SHADOWS.soft,
  },
  festivalTopMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 8,
  },
  festivalBadge: {
    borderRadius: RADIUS.badge,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  festivalBadgeText: {
    fontSize: 11.5,
    fontWeight: '700',
    fontFamily: FONTS.body,
  },
  festivalVenue: {
    color: 'rgba(255,249,240,0.92)',
    fontSize: 12,
    fontWeight: '600',
    fontFamily: FONTS.body,
  },
  festivalGreeting: {
    color: '#FCE7A2',
    fontSize: 12.5,
    fontWeight: '600',
    fontFamily: FONTS.body,
  },
  festivalTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
    fontFamily: FONTS.heading,
    lineHeight: 23,
    marginTop: 3,
  },
  festivalSubtitle: {
    color: 'rgba(255,249,240,0.92)',
    fontSize: 13.5,
    fontFamily: FONTS.body,
    lineHeight: 19,
    marginTop: 5,
  },
  festivalFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 12,
    paddingTop: 11,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.2)',
  },
  imComingBtn: {
    backgroundColor: COLORS.gold,
    borderRadius: 12,
    paddingHorizontal: 14,
    minHeight: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imComingBtnJoined: {
    backgroundColor: COLORS.white,
  },
  imComingText: {
    color: COLORS.text,
    fontSize: 13.5,
    fontWeight: '700',
    fontFamily: FONTS.heading,
  },
  imComingTextJoined: {
    color: COLORS.primary,
  },

  // Sections
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.xl,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: COLORS.text,
    fontFamily: FONTS.heading,
    marginTop: SPACING.xl,
    marginBottom: 10,
  },
  sectionLinkBtn: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 6,
    marginTop: 8,
  },
  sectionLink: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.primary,
    fontFamily: FONTS.body,
  },

  // Quick Actions
  quickGrid: {
    flexDirection: 'row',
    gap: 8,
    width: '100%',
  },
  quickCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.card,
    paddingTop: 12,
    paddingBottom: 10,
    paddingHorizontal: 4,
    height: 102,
    alignItems: 'center',
    justifyContent: 'flex-start',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  quickIconTile: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 7,
  },
  quickLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.text,
    textAlign: 'center',
    lineHeight: 15,
    fontFamily: FONTS.body,
  },
  dualRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  dualCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.card,
    padding: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderLeftWidth: 4,
    ...SHADOWS.card,
  },
  dualBadge: {
    alignSelf: 'flex-start',
    borderRadius: 99,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginBottom: 6,
  },
  dualBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    fontFamily: FONTS.body,
  },
  dualTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: COLORS.text,
    fontFamily: FONTS.heading,
  },
  dualSub: {
    fontSize: 11.5,
    color: COLORS.muted,
    marginTop: 2,
    lineHeight: 15,
    fontFamily: FONTS.body,
  },
  monthChip: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 99,
    paddingHorizontal: 14,
    minHeight: 36,
    justifyContent: 'center',
  },
  monthChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  monthChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
    fontFamily: FONTS.body,
  },
  monthChipTextActive: {
    color: '#FFFFFF',
  },
  monthEventCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.card,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderLeftWidth: 4,
    gap: 12,
    ...SHADOWS.card,
  },
  monthDayBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthDayMonth: { color: '#FFFFFF', fontSize: 10, fontWeight: '700', fontFamily: FONTS.body },
  monthDayNum: { color: '#FFFFFF', fontSize: 17, fontWeight: '800', fontFamily: FONTS.heading, marginTop: -2 },
  monthEventTitle: { fontSize: 14.5, fontWeight: '700', color: COLORS.text, fontFamily: FONTS.heading },
  monthEventVenue: { fontSize: 12.5, color: COLORS.muted, marginTop: 2, fontFamily: FONTS.body },

  // Wishes
  wishList: { gap: 10 },
  wishCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.card,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderLeftWidth: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    ...SHADOWS.card,
  },
  wishAvatar: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wishAvatarText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    fontFamily: FONTS.heading,
  },
  wishTag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: RADIUS.badge,
    marginBottom: 4,
  },
  wishTagText: {
    fontSize: 12.5,
    fontWeight: '700',
    fontFamily: FONTS.body,
  },
  wishName: {
    color: COLORS.text,
    fontSize: 16.5,
    fontWeight: '700',
    fontFamily: FONTS.heading,
  },
  wishMsg: {
    color: COLORS.muted,
    fontSize: 15,
    lineHeight: 20,
    fontFamily: FONTS.body,
    marginTop: 2,
  },
  wishBtn: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.button,
    paddingHorizontal: 14,
    minHeight: SPACING.minTap,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
  },
  wishBtnDone: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  wishBtnText: {
    color: COLORS.primary,
    fontSize: 14.5,
    fontWeight: '700',
    fontFamily: FONTS.body,
  },
  wishBtnTextDone: {
    color: '#FFFFFF',
  },

  // Announcements
  announcementCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.card,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderLeftWidth: 4,
    ...SHADOWS.card,
  },
  annBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.badge,
  },
  annBadgeText: {
    fontSize: 13,
    fontWeight: '700',
    fontFamily: FONTS.body,
  },
  annTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
    fontFamily: FONTS.heading,
    marginTop: 8,
  },
  annMeta: {
    fontSize: 15.5,
    color: COLORS.muted,
    fontFamily: FONTS.body,
    marginTop: 3,
  },

  // Membership card
  memberCard: {
    marginTop: SPACING.xl,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.card,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    ...SHADOWS.card,
  },
  goldBadge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.amberBg,
    borderRadius: RADIUS.badge,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  goldBadgeText: {
    color: COLORS.amberText,
    fontSize: 12.5,
    fontWeight: '700',
    fontFamily: FONTS.body,
  },
  memberNoText: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '700',
    fontFamily: FONTS.heading,
    marginTop: 10,
  },
  memberSubText: {
    color: COLORS.primary,
    fontSize: 15.5,
    fontWeight: '600',
    fontFamily: FONTS.body,
    marginTop: 2,
  },
  memberPtsText: {
    color: COLORS.muted,
    fontSize: 15,
    fontFamily: FONTS.body,
    marginTop: 2,
  },
  qrBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
    minWidth: 78,
    minHeight: 78,
  },
  viewQrText: {
    color: COLORS.primary,
    fontSize: 13.5,
    fontWeight: '700',
    fontFamily: FONTS.body,
    marginTop: 4,
  },

  // Partner Banner
  partnerBanner: {
    backgroundColor: COLORS.primaryDark,
    borderRadius: RADIUS.card,
    padding: 18,
    marginTop: SPACING.xl,
    flexDirection: 'row',
    alignItems: 'center',
    ...SHADOWS.soft,
  },
  partnerTitle: {
    color: '#FFFFFF',
    fontSize: 17.5,
    fontWeight: '700',
    fontFamily: FONTS.heading,
    lineHeight: 23,
    marginTop: 10,
  },
  partnerSub: {
    color: 'rgba(255,249,240,0.88)',
    fontSize: 15,
    lineHeight: 21,
    fontFamily: FONTS.body,
    marginTop: 5,
  },
  goldCtaBtn: {
    backgroundColor: COLORS.gold,
    borderRadius: RADIUS.button,
    paddingHorizontal: 18,
    minHeight: SPACING.minTap,
    justifyContent: 'center',
    alignItems: 'center',
  },
  goldCtaText: {
    color: COLORS.text,
    fontSize: 15.5,
    fontWeight: '700',
    fontFamily: FONTS.heading,
  },

  // Products & Services Grid
  servicesGrid: {
    flexDirection: 'row',
    gap: 8,
    width: '100%',
  },
  serviceTile: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.card,
    paddingVertical: 12,
    paddingHorizontal: 4,
    minHeight: 86,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.card,
  },
  serviceLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 7,
    textAlign: 'center',
    fontFamily: FONTS.body,
  },

  // Search Results
  searchResultsCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.card,
    padding: 16,
    marginTop: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  searchResultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  searchResultsTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
    fontFamily: FONTS.heading,
  },
  clearLinkBtn: { minHeight: 40, justifyContent: 'center', paddingHorizontal: 8 },
  clearFilterLink: { fontSize: 15, fontWeight: '700', color: COLORS.primary, fontFamily: FONTS.body },
  resultGroupLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.muted,
    marginBottom: 8,
    textTransform: 'uppercase',
    fontFamily: FONTS.body,
  },
  providerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.canvas,
    borderRadius: RADIUS.card,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  providerBadge: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  providerBadgeText: { fontSize: 14, fontWeight: '700', color: COLORS.primary, fontFamily: FONTS.heading },
  providerTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  providerName: { fontSize: 16, fontWeight: '700', color: COLORS.text, flexShrink: 1, fontFamily: FONTS.heading },
  verifiedTag: { backgroundColor: COLORS.successBg, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 99 },
  verifiedTagText: { color: COLORS.primary, fontSize: 11.5, fontWeight: '700', fontFamily: FONTS.body },
  providerOcc: { fontSize: 14.5, fontWeight: '600', color: COLORS.primaryDark, marginTop: 2, fontFamily: FONTS.body },
  providerLoc: { fontSize: 13.5, color: COLORS.muted, marginTop: 2, fontFamily: FONTS.body },
  callPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 14,
    minHeight: SPACING.minTap,
    borderRadius: RADIUS.pill,
  },
  callPillText: { color: COLORS.primary, fontSize: 14, fontWeight: '700', fontFamily: FONTS.body },
  miniResultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.canvas,
    borderRadius: RADIUS.card,
    padding: 12,
    minHeight: SPACING.minTap,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  miniResultTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text, fontFamily: FONTS.heading },
  miniResultSub: { fontSize: 14, color: COLORS.muted, marginTop: 2, fontFamily: FONTS.body },
  miniResultCta: { fontSize: 14.5, fontWeight: '700', color: COLORS.primary, fontFamily: FONTS.body },
  priceMiniBadge: {
    backgroundColor: COLORS.amberBg,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  priceMiniText: { fontSize: 13, fontWeight: '700', color: COLORS.amberText, fontFamily: FONTS.body },
  emptySearchBox: { alignItems: 'center', paddingVertical: 16 },
  emptySearchTitle: { fontSize: 17, fontWeight: '700', color: COLORS.text, fontFamily: FONTS.heading },
  emptySearchSub: {
    fontSize: 15.5,
    color: COLORS.muted,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 22,
    fontFamily: FONTS.body,
  },
  emptyAddBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 20,
    minHeight: SPACING.minTap,
    justifyContent: 'center',
    marginTop: 14,
  },
  emptyAddBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15, fontFamily: FONTS.body },

  // Locality Modal
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(31,41,51,0.55)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 28,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalTitle: { fontSize: 19, fontWeight: '700', color: COLORS.text, fontFamily: FONTS.heading },
  modalCloseBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surfaceWarm,
    borderRadius: 99,
  },
  modalCloseText: { fontWeight: '800', fontSize: 16, color: COLORS.text },
  gpsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    borderRadius: 12,
    minHeight: 44,
    marginBottom: 12,
  },
  gpsBtnText: {
    color: COLORS.primaryDark,
    fontSize: 14,
    fontWeight: '700',
    fontFamily: FONTS.body,
  },
  customLocRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  customLocInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.card,
    paddingHorizontal: 14,
    minHeight: SPACING.minTap,
    fontSize: 16,
    backgroundColor: COLORS.inputBg,
    color: COLORS.text,
    fontFamily: FONTS.body,
  },
  customLocApply: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.card,
    paddingHorizontal: 18,
    minHeight: SPACING.minTap,
    justifyContent: 'center',
  },
  customLocApplyText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15, fontFamily: FONTS.body },
  locChipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  locOption: {
    backgroundColor: COLORS.canvas,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 16,
    minHeight: 44,
    justifyContent: 'center',
  },
  locOptionActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  locOptionText: { fontSize: 15, fontWeight: '600', color: COLORS.text, fontFamily: FONTS.body },
  locOptionTextActive: { color: '#FFFFFF' },
});
