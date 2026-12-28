import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { apiRequest } from './core/api';
import { MobileUserSession } from './core/auth';
import { I18nProvider, useI18n } from './core/i18n';
import { appStorage } from './core/storage';
import { AnimatedTabBar, TabKey } from './shared/components/AnimatedTabBar';
import {
  BackArrowIcon,
  InfoCircleIcon,
  ProfileIcon,
} from './shared/components/AppIcons';
import { COLORS, FONTS } from './shared/theme';
import { useReduceMotion } from './shared/hooks/useReduceMotion';
import { LotusHeaderPattern } from './shared/components/FestiveUi';
import {
  BuySellListing,
  CommunityEvent,
  LocalProvider,
  LoyaltyEntry,
  MobileCommunity,
  MobileService,
  MobileTransaction,
  SavedAddressItem,
  SupportTicketItem,
} from './shared/types';
import { BillsModal } from './features/bills/BillsModal';
import {
  INITIAL_BUY_SELL,
  INITIAL_COMMUNITIES,
  INITIAL_EVENTS,
} from './features/community/communityData';
import { CommunityScreen, CommunitySubTab } from './features/community/CommunityScreen';
import { FinanceModal } from './features/finance/FinanceModal';
import {
  DEFAULT_ADS,
  INITIAL_LOCAL_PROVIDERS,
  PromoAd,
} from './features/home/homeData';
import { HomeScreen } from './features/home/HomeScreen';
import { WonVoucher } from './features/home/WeeklySpinWheel';
import { NotificationsScreen } from './features/notifications/NotificationsScreen';
import { AuthScreen } from './features/onboarding/AuthScreen';
import { CommunityWelcomeSheet } from './features/onboarding/CommunityWelcomeSheet';
import { LanguageScreen } from './features/onboarding/LanguageScreen';
import { SplashScreen } from './features/onboarding/SplashScreen';
import { ProfileSection, ProfileScreen } from './features/profile/ProfileScreen';
import { LoyaltyRewardsModal } from './features/rewards/LoyaltyRewardsModal';
import { ScanPaySection } from './features/scan_pay/ScanPaySection';
import { INITIAL_SERVICES } from './features/services/servicesData';
import { ServicesScreen } from './features/services/ServicesScreen';
import { ShopModal } from './features/shop/ShopModal';
import { SupportScreen } from './features/support/SupportScreen';

function AppShell() {
  const { hasChosenLanguage, t } = useI18n();
  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [showLanguagePicker, setShowLanguagePicker] = useState<boolean>(!hasChosenLanguage);
  const [session, setSession] = useState<MobileUserSession | null>(null);

  const [activeTab, setActiveTab] = useState<TabKey>('Home');
  const [showSupportPage, setShowSupportPage] = useState(false);
  const [showNotificationsPage, setShowNotificationsPage] = useState(false);
  const [showWelcomeSheet, setShowWelcomeSheet] = useState(false);
  const [scanCount, setScanCount] = useState<number>(() => {
    const saved = Number(appStorage.getItem('meenakshi_scan_count') || '0');
    return Number.isFinite(saved) && saved >= 0 ? saved : 0;
  });
  const [savedVouchers, setSavedVouchers] = useState<WonVoucher[]>(() => {
    try {
      const raw = appStorage.getItem('meenakshi_vouchers');
      return raw ? (JSON.parse(raw) as WonVoucher[]) : [];
    } catch {
      return [];
    }
  });
  const [communitySubTab, setCommunitySubTab] = useState<CommunitySubTab>('COMMUNITIES');
  const [profileSection, setProfileSection] = useState<ProfileSection>('OVERVIEW');
  const [showLoyaltyModal, setShowLoyaltyModal] = useState(false);

  const [selectedLocality, setSelectedLocality] = useState<string>('All Localities');
  const [services, setServices] = useState<MobileService[]>(INITIAL_SERVICES);
  const [communities, setCommunities] = useState<MobileCommunity[]>(INITIAL_COMMUNITIES);
  const [providers, setProviders] = useState<LocalProvider[]>(INITIAL_LOCAL_PROVIDERS);
  const [listings, setListings] = useState<BuySellListing[]>(INITIAL_BUY_SELL);
  const [events, setEvents] = useState<CommunityEvent[]>(INITIAL_EVENTS);
  const [selectedService, setSelectedService] = useState<MobileService | null>(null);
  const [ads, setAds] = useState<PromoAd[]>(DEFAULT_ADS);

  const [tickets, setTickets] = useState<SupportTicketItem[]>([
    {
      id: 'tk1',
      ticketNo: '#T-674',
      category: 'PAYMENTS',
      subject: 'Payment not received',
      description: 'Checking settlement status.',
      status: 'IN_PROGRESS',
      updatedLabel: '10 min ago',
    },
    {
      id: 'tk2',
      ticketNo: '#T-512',
      category: 'KYC',
      subject: 'KYC question',
      description: 'PAN verification status.',
      status: 'RESOLVED',
      updatedLabel: '2 days ago',
    },
  ]);

  const [addresses, setAddresses] = useState<SavedAddressItem[]>([
    { id: 'addr1', label: 'HOME', line1: 'Jayanagar 4th Block', city: 'Bengaluru', pincode: '560011', isDefault: true },
  ]);

  const [loyaltyHistory, setLoyaltyHistory] = useState<LoyaltyEntry[]>([
    { id: 'l1', type: 'EARN', points: 200, description: 'Google registration welcome bonus', date: '2026-12-09' },
  ]);
  const [transactions, setTransactions] = useState<MobileTransaction[]>([
    { id: 'tx1', orderNumber: 'SNP-1796813834398', title: 'Sri Lakshmi Provision Store', gateway: 'SCAN_PAY', amount: 405, status: 'SUCCESS', invoiceNo: 'SNP-1796813834398', date: '2026-12-09' },
    { id: 'tx2', orderNumber: 'ORD-1733391042', title: 'Swarna 22K Gold Monthly Deposit', gateway: 'CASHFREE', amount: 5000, status: 'SUCCESS', invoiceNo: 'INV-2026-881202', date: '2026-12-05' },
  ]);

  const [showAddCommunity, setShowAddCommunity] = useState(false);
  const [commName, setCommName] = useState('');
  const [commCategory, setCommCategory] = useState('TRADE');
  const [commLocality, setCommLocality] = useState('');
  const [commCity, setCommCity] = useState('Bengaluru');
  const [commState] = useState('Karnataka');
  const [commPincode, setCommPincode] = useState('');
  const [commContact] = useState('');
  const [commReferral, setCommReferral] = useState('');
  const [commBannerMsg, setCommBannerMsg] = useState('');

  const [kycPan, setKycPan] = useState('ABCPS1234F');
  const [kycAadhaar, setKycAadhaar] = useState('4821');
  const [kycLocality, setKycLocality] = useState('Jayanagar 4th Block');
  const [kycCity, setKycCity] = useState('Bengaluru');
  const [kycPincode, setKycPincode] = useState('560011');
  const [kycMsg, setKycMsg] = useState('');

  const [memGateway, setMemGateway] = useState<'RAZORPAY' | 'CASHFREE'>('RAZORPAY');
  const [memMsg, setMemMsg] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const reduceMotion = useReduceMotion();
  const screenFade = useRef(new Animated.Value(1)).current;
  const screenLift = useRef(new Animated.Value(0)).current;

  // Load Poppins & Inter Google Fonts cleanly on Web
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const id = 'meenakshi-google-fonts';
    if (!document.getElementById(id)) {
      const link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      link.href =
        'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Poppins:wght@600;700;800&display=swap';
      document.head.appendChild(link);
    }
  }, []);

  // Smooth 260ms screen transition respecting Reduce Motion
  useEffect(() => {
    if (reduceMotion) {
      screenFade.setValue(1);
      screenLift.setValue(0);
      return;
    }
    screenFade.setValue(0.82);
    screenLift.setValue(10);
    Animated.parallel([
      Animated.timing(screenFade, {
        toValue: 1,
        duration: 260,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(screenLift, {
        toValue: 0,
        duration: 280,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start();
  }, [activeTab, showSupportPage, reduceMotion, screenFade, screenLift]);

  const handleRefreshHome = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 900);
  };

  useEffect(() => {
    if (!session?.accessToken) return;
    const token = session.accessToken;

    Promise.all([
      apiRequest<Record<string, unknown>>('/users/me', { token }),
      apiRequest<Array<Record<string, unknown>>>('/communities', { token }),
      apiRequest<{ bonusPoints: number; referralCode: string; transactions: Array<Record<string, unknown>> }>('/loyalty/me', { token }),
      apiRequest<Array<Record<string, unknown>>>('/scan-pay/history', { token }),
      apiRequest<Array<Record<string, unknown>>>('/payments/my-transactions', { token }),
      apiRequest<Array<Record<string, unknown>>>('/advertisements', { token }),
      apiRequest<Array<Record<string, unknown>>>('/support/tickets/my', { token }),
    ]).then(([meData, commData, loyaltyData, scanPayData, payData, adData, ticketData]) => {
      const joinedIds = new Set<string>();
      if (meData) {
        const mems = (meData.memberships as Array<Record<string, unknown>>) || [];
        const activeMem = mems.find((m) => m.status === 'ACTIVE');
        const comms = (meData.communityMemberships as Array<{ communityId: string }>) || [];
        comms.forEach((c) => joinedIds.add(c.communityId));
        const prof = meData.profile as Record<string, unknown> | undefined;
        const addrs = (meData.addresses as Array<Record<string, unknown>>) || [];
        if (addrs.length > 0) {
          setAddresses(
            addrs.map((a) => ({
              id: String(a.id),
              label: String(a.label || 'HOME'),
              line1: String(a.line1 || ''),
              city: String(a.city || ''),
              pincode: String(a.pincode || ''),
              isDefault: Boolean(a.isDefault),
            })),
          );
        }
        const primaryAddr = addrs[0];
        setSession((prev) =>
          prev
            ? {
                ...prev,
                fullName: String(prof?.fullName || prev.fullName),
                mobile: String(meData.mobile || prev.mobile || ''),
                email: String(meData.email || prev.email),
                referralCode: String(meData.referralCode || prev.referralCode),
                bonusPoints: Number(meData.bonusPoints ?? prev.bonusPoints),
                kycStatus: (meData.kycStatus as MobileUserSession['kycStatus']) || prev.kycStatus,
                hasActiveMembership: Boolean(activeMem),
                membershipNumber: String(activeMem?.membershipNumber || prev.membershipNumber),
                occupation: String(prof?.occupation || prev.occupation || ''),
                locality: String(primaryAddr?.line1 || prev.locality || ''),
                city: String(primaryAddr?.city || prev.city || ''),
                pincode: String(primaryAddr?.pincode || prev.pincode || ''),
              }
            : prev,
        );
      }

      if (Array.isArray(commData) && commData.length > 0) {
        setCommunities(
          commData.map((c) => ({
            id: String(c.id),
            code: String(c.code),
            name: String(c.name),
            category: String(c.category || 'TRADE'),
            locality: String(c.locality || 'Central'),
            city: String(c.city || ''),
            pincode: String(c.pincode || ''),
            isFreeRegistration: Boolean(c.isFreeRegistration ?? true),
            membersCount: Number((c._count as Record<string, number> | undefined)?.members || 0),
            joined: joinedIds.has(String(c.id)),
          })),
        );
      }

      if (loyaltyData?.transactions) {
        setLoyaltyHistory(
          loyaltyData.transactions.map((t) => ({
            id: String(t.id),
            type: (t.type as 'EARN' | 'REDEEM') || 'EARN',
            points: Number(t.points || 0),
            description: String(t.description || ''),
            date: String(t.createdAt || '').slice(0, 10),
          })),
        );
      }

      const mergedTxns: MobileTransaction[] = [];
      if (Array.isArray(scanPayData)) {
        scanPayData.forEach((s) => {
          mergedTxns.push({
            id: String(s.id),
            orderNumber: String(s.txnRef),
            title: String(s.payeeName),
            gateway: 'SCAN_PAY',
            amount: Number(s.netPaid || s.amount || 0),
            status: 'SUCCESS',
            invoiceNo: String(s.txnRef),
            date: String(s.createdAt || '').slice(0, 10),
          });
        });
      }
      if (Array.isArray(payData)) {
        payData.forEach((p) => {
          mergedTxns.push({
            id: String(p.id),
            orderNumber: String(p.orderNumber),
            title: String(p.purpose),
            gateway: (p.gateway as 'RAZORPAY' | 'CASHFREE') || 'RAZORPAY',
            amount: Number(p.amount || 0),
            status: (p.status as 'SUCCESS' | 'PENDING' | 'REFUNDED') || 'SUCCESS',
            invoiceNo: String((p.invoice as Record<string, unknown> | undefined)?.invoiceNumber || '—'),
            date: String(p.createdAt || '').slice(0, 10),
          });
        });
      }
      if (mergedTxns.length > 0) {
        setTransactions(mergedTxns);
      }

      if (Array.isArray(adData) && adData.length > 0) {
        const dbAds: PromoAd[] = adData.map((a) => ({
          id: String(a.id),
          tag: String(a.placement || 'Partner offer'),
          title: String(a.title),
          subtitle: String(a.subtitle || 'Eligibility check by partner NBFCs for verified members.'),
          cta: 'Apply',
          targetTab: 'Services',
        }));
        setAds([DEFAULT_ADS[0], ...dbAds, DEFAULT_ADS[2]]);
      }

      if (Array.isArray(ticketData) && ticketData.length > 0) {
        setTickets(
          ticketData.map((tk) => ({
            id: String(tk.id),
            ticketNo: String(tk.ticketNo || '#T-100'),
            category: String(tk.category || 'GENERAL'),
            subject: String(tk.subject || ''),
            description: String(tk.description || ''),
            status: (tk.status as SupportTicketItem['status']) || 'IN_PROGRESS',
            updatedLabel: String(tk.updatedAt || '').slice(0, 10) || 'Recent',
          })),
        );
      }
    });
  }, [session?.accessToken]);

  if (showSplash) {
    return (
      <SafeAreaView style={styles.splashSafe} edges={['top', 'bottom']}>
        <StatusBar style="light" />
        <SplashScreen onFinish={() => setShowSplash(false)} />
      </SafeAreaView>
    );
  }

  if (showLanguagePicker) {
    return (
      <SafeAreaView style={styles.safeTop} edges={['top']}>
        <StatusBar style="light" />
        <View style={styles.safeInner}>
          <LanguageScreen showBack={Boolean(session)} onDone={() => setShowLanguagePicker(false)} />
        </View>
        <SafeAreaView style={styles.safeBottom} edges={['bottom']} />
      </SafeAreaView>
    );
  }

  if (!session) {
    return (
      <SafeAreaView style={styles.safeTop} edges={['top']}>
        <StatusBar style="light" />
        <View style={styles.safeInner}>
          <AuthScreen
            onOpenLanguage={() => setShowLanguagePicker(true)}
            onAuthenticated={(s) => {
              setSession(s);
              setShowWelcomeSheet(true);
              setActiveTab('Home');
            }}
          />
        </View>
        <SafeAreaView style={styles.safeBottom} edges={['bottom']} />
      </SafeAreaView>
    );
  }

  const handleRegisterFreeCommunity = async () => {
    if (!commName.trim() || !commLocality.trim()) {
      setCommBannerMsg('Please enter Community Name and Locality.');
      return;
    }

    const res = await apiRequest<{
      community: { id: string; code: string; name: string; locality: string; city: string; pincode: string; category: string };
      bonusPointsEarned: number;
      totalBonusPoints: number;
    }>('/communities/register-free', {
      method: 'POST',
      token: session.accessToken,
      body: {
        name: commName.trim(),
        category: commCategory,
        locality: commLocality.trim(),
        city: commCity.trim() || 'Bengaluru',
        state: commState.trim() || 'Karnataka',
        pincode: commPincode.trim() || '560001',
        contactPerson: commContact.trim() || session.fullName,
        contactMobile: session.mobile,
        referralCode: commReferral.trim() || undefined,
      },
    });

    const earned = res?.bonusPointsEarned ?? (commReferral.trim() ? 250 : 100);
    const newComm: MobileCommunity = {
      id: res?.community?.id || `c_${Date.now()}`,
      code: res?.community?.code || commName.slice(0, 8).toUpperCase(),
      name: commName.trim(),
      category: commCategory,
      locality: commLocality.trim(),
      city: commCity.trim() || 'Bengaluru',
      pincode: commPincode.trim() || '560001',
      isFreeRegistration: true,
      membersCount: 1,
      joined: true,
    };

    setCommunities((prev) => [newComm, ...prev]);
    setSession((prev) =>
      prev ? { ...prev, bonusPoints: res?.totalBonusPoints ?? prev.bonusPoints + earned } : prev,
    );
    setLoyaltyHistory((prev) => [
      {
        id: `l_${Date.now()}`,
        type: 'EARN',
        points: earned,
        description: `Free community registered: ${newComm.name} (${newComm.locality})`,
        date: 'Just now',
      },
      ...prev,
    ]);
    setCommBannerMsg(`Saved FREE (₹0)! You earned +${earned} Bonus Points.`);
    setCommName('');
    setCommLocality('');
    setCommPincode('');
    setCommReferral('');
    setShowAddCommunity(false);
  };

  const handleJoinCommunityFree = async (comm: MobileCommunity) => {
    if (comm.joined) return;
    const res = await apiRequest<{ bonusPointsEarned: number }>(`/communities/${comm.id}/join-free`, {
      method: 'POST',
      token: session.accessToken,
      body: { referralCode: commReferral.trim() || undefined },
    });
    const earned = res?.bonusPointsEarned ?? 50;
    setCommunities((prev) =>
      prev.map((c) => (c.id === comm.id ? { ...c, joined: true, membersCount: c.membersCount + 1 } : c)),
    );
    setSession((prev) => (prev ? { ...prev, bonusPoints: prev.bonusPoints + earned } : prev));
    setLoyaltyHistory((prev) => [
      { id: `l_${Date.now()}`, type: 'EARN', points: earned, description: `Joined ${comm.name} (Free)`, date: 'Just now' },
      ...prev,
    ]);
  };

  const handleSaveKyc = async () => {
    const res = await apiRequest<{ kycStatus?: MobileUserSession['kycStatus'] }>('/users/me/kyc', {
      method: 'POST',
      token: session.accessToken,
      body: {
        fullName: session.fullName,
        panNumber: kycPan,
        aadhaarLast4: kycAadhaar,
        locality: kycLocality,
        city: kycCity,
        pincode: kycPincode,
      },
    });
    const nextStatus = res?.kycStatus || (session.accessToken ? 'PENDING' : 'VERIFIED');
    setSession((prev) =>
      prev ? { ...prev, kycStatus: nextStatus, locality: kycLocality, city: kycCity, pincode: kycPincode } : prev,
    );
    setKycMsg(
      nextStatus === 'PENDING'
        ? 'KYC saved to PostgreSQL! Pending Admin approval in CRM.'
        : 'KYC details & locality saved and verified!',
    );
  };

  const handleActivateMembership = async () => {
    const orderRes = await apiRequest<{ order: { orderNumber: string } }>('/payments/orders', {
      method: 'POST',
      token: session.accessToken,
      body: { gateway: memGateway, purpose: 'MEMBERSHIP_FEE', amount: 2150 },
    });
    if (orderRes?.order?.orderNumber) {
      await apiRequest('/payments/webhooks/sandbox-confirm', {
        method: 'POST',
        token: session.accessToken,
        body: { gateway: memGateway, orderNumber: orderRes.order.orderNumber },
      });
    }
    const memNo = `MEM-2026-${Math.floor(100000 + Math.random() * 899999)}`;
    setSession((prev) =>
      prev
        ? {
            ...prev,
            hasActiveMembership: true,
            membershipNumber: memNo,
            bonusPoints: prev.bonusPoints + 300,
          }
        : prev,
    );
    setTransactions((prev) => [
      {
        id: `tx_${Date.now()}`,
        orderNumber: orderRes?.order?.orderNumber || `ORD-${Date.now().toString().slice(-6)}`,
        title: 'Annual Community Membership (₹2,150)',
        gateway: memGateway,
        amount: 2150,
        status: 'SUCCESS',
        invoiceNo: `INV-2026-${String(Date.now()).slice(-6)}`,
        date: 'Just now',
      },
      ...prev,
    ]);
    setMemMsg(`Membership ${memNo} activated via ${memGateway}! +300 Bonus Points credited.`);
  };

  const handleServiceTransact = async (svc: MobileService, summary: string, amount: number) => {
    if (session.accessToken) {
      await apiRequest(`/services/${svc.slug}/enroll`, {
        method: 'POST',
        token: session.accessToken,
        body: { summary, amount },
      });
    }
    setServices((prev) => prev.map((s) => (s.slug === svc.slug ? { ...s, enrolled: true } : s)));
    const inv = `INV-2026-${String(Date.now()).slice(-6)}`;
    setTransactions((prev) => [
      {
        id: `tx_${Date.now()}`,
        orderNumber: `ORD-${Date.now().toString().slice(-8)}`,
        title: summary,
        gateway: 'RAZORPAY',
        amount,
        status: 'SUCCESS',
        invoiceNo: inv,
        date: 'Today',
      },
      ...prev,
    ]);
  };

  const userSubLabel = session.mobile || session.email || session.referralCode;
  const refCampaign = ads.find((a) => a.id === 'ad-community') || DEFAULT_ADS[2];

  const isBillService = selectedService?.slug === 'recharge' || selectedService?.slug === 'fastag';
  const isShopService = selectedService?.slug === 'ecommerce';
  const isFinanceService = Boolean(selectedService && !isBillService && !isShopService);

  return (
    <SafeAreaView style={styles.safeTop} edges={['top']}>
      <View style={styles.safeInner}>
      <StatusBar style="light" />

      {/* Support Header OR Notifications Header OR Standard Sub-page Emerald Header */}
      {showSupportPage ? (
        <View style={styles.supportTopBar}>
          <LotusHeaderPattern opacity={0.14} color={COLORS.gold} />
          <TouchableOpacity style={styles.subTopCircleBtn} onPress={() => setShowSupportPage(false)}>
            <BackArrowIcon size={20} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.supportTopTitle}>{t.support}</Text>
        </View>
      ) : showNotificationsPage ? (
        <View style={styles.supportTopBar}>
          <LotusHeaderPattern opacity={0.14} color={COLORS.gold} />
          <TouchableOpacity style={styles.subTopCircleBtn} onPress={() => setShowNotificationsPage(false)}>
            <BackArrowIcon size={20} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.supportTopTitle}>{t.notifications}</Text>
        </View>
      ) : (
        activeTab !== 'Home' && (
          <View style={styles.subTopBar}>
            <LotusHeaderPattern opacity={0.14} color={COLORS.gold} />
            <TouchableOpacity style={styles.subTopCircleBtn} onPress={() => setActiveTab('Home')}>
              <BackArrowIcon size={20} color="#FFFFFF" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.subTopUserWrap} onPress={() => setActiveTab('Profile')}>
              <View style={styles.subTopAvatar}>
                <ProfileIcon size={22} color={COLORS.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.subTopUserName} numberOfLines={1}>
                  {session.fullName || 'Community Member'}
                </Text>
                <Text style={styles.subTopUserMeta} numberOfLines={1}>
                  {userSubLabel}
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.subTopCircleBtn} onPress={() => setShowLoyaltyModal(true)}>
              <InfoCircleIcon size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        )
      )}

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          activeTab === 'Home' ? (
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefreshHome}
              tintColor={COLORS.gold}
              colors={[COLORS.primary, COLORS.gold, COLORS.maroon]}
              progressBackgroundColor={COLORS.white}
            />
          ) : undefined
        }
      >
        <Animated.View
          style={{
            opacity: screenFade,
            transform: [{ translateY: screenLift }],
          }}
        >
        {showSupportPage ? (
          <View style={styles.tabPagePad}>
            <SupportScreen
              accessToken={session.accessToken}
              tickets={tickets}
              onAddTicket={(tk) => setTickets((prev) => [tk, ...prev])}
            />
          </View>
        ) : showNotificationsPage ? (
          <View style={styles.tabPagePad}>
            <NotificationsScreen />
          </View>
        ) : (
          <>
            {activeTab === 'Home' && (
              <HomeScreen
                session={session}
                services={services}
                communities={communities}
                providers={providers}
                listings={listings}
                ads={ads}
                selectedLocality={selectedLocality}
                onChangeLocality={setSelectedLocality}
                onNavigateTab={setActiveTab}
                onOpenService={setSelectedService}
                onOpenAddCommunity={() => {
                  setCommunitySubTab('COMMUNITIES');
                  setShowAddCommunity(true);
                  setActiveTab('Communities');
                }}
                onOpenEvents={() => {
                  setCommunitySubTab('EVENTS');
                  setActiveTab('Communities');
                }}
                onOpenKyc={() => {
                  setProfileSection('KYC');
                  setActiveTab('Profile');
                }}
                onOpenMembershipQr={() => {
                  setProfileSection('MEMBERSHIP');
                  setActiveTab('Profile');
                }}
                onOpenRewards={() => setShowLoyaltyModal(true)}
                onOpenNotifications={() => setShowNotificationsPage(true)}
                onOpenRegisterMyService={() => {
                  setProfileSection('LOCAL_BUSINESS');
                  setActiveTab('Profile');
                }}
                onOpenSupport={() => setShowSupportPage(true)}
                onOpenLanguage={() => setShowLanguagePicker(true)}
                onWinVoucher={(voucher) => {
                  setSavedVouchers((prev) => {
                    const next = [voucher, ...prev].slice(0, 20);
                    appStorage.setItem('meenakshi_vouchers', JSON.stringify(next));
                    return next;
                  });
                }}
                isRefreshing={isRefreshing}
                onTriggerRefresh={handleRefreshHome}
              />
            )}

            {activeTab === 'Communities' && (
              <View style={styles.tabPagePad}>
                <CommunityScreen
                  subTab={communitySubTab}
                  onChangeSubTab={setCommunitySubTab}
                  communities={communities}
                  providers={providers}
                  listings={listings}
                  events={events}
                  refCampaign={refCampaign}
                  showAddCommunity={showAddCommunity}
                  setShowAddCommunity={setShowAddCommunity}
                  commBannerMsg={commBannerMsg}
                  commName={commName}
                  setCommName={setCommName}
                  commLocality={commLocality}
                  setCommLocality={setCommLocality}
                  commPincode={commPincode}
                  setCommPincode={setCommPincode}
                  commCity={commCity}
                  setCommCity={setCommCity}
                  commCategory={commCategory}
                  setCommCategory={setCommCategory}
                  commReferral={commReferral}
                  setCommReferral={setCommReferral}
                  onRegisterFreeCommunity={handleRegisterFreeCommunity}
                  onJoinCommunityFree={handleJoinCommunityFree}
                  onAddListing={(item) =>
                    setListings((prev) => [
                      { ...item, id: `bs_${Date.now()}`, createdAt: 'Just now' },
                      ...prev,
                    ])
                  }
                  onToggleEventRsvp={(id) =>
                    setEvents((prev) =>
                      prev.map((ev) =>
                        ev.id === id
                          ? { ...ev, rsvped: !ev.rsvped, rsvpCount: ev.rsvpCount + (ev.rsvped ? -1 : 1) }
                          : ev,
                      ),
                    )
                  }
                  onOpenRewards={() => setShowLoyaltyModal(true)}
                  userFullName={session.fullName}
                  userLocality={session.locality || kycLocality}
                  userPhone={session.mobile}
                />
              </View>
            )}

            {activeTab === 'Scan & Pay' && (
              <View style={styles.tabPagePad}>
                <ScanPaySection
                  bonusPoints={session.bonusPoints}
                  transactions={transactions}
                  onQrScanned={() => {
                    setScanCount((prev) => {
                      const next = prev + 1;
                      appStorage.setItem('meenakshi_scan_count', String(next));
                      return next;
                    });
                  }}
                  onRecordPayment={async ({ payeeName, payeeUpi, amount, useBonusPoints }) => {
                    const res = await apiRequest<{
                      transaction: { txnRef: string; pointsUsed: number; pointsEarned: number; netPaid: number };
                      totalBonusPoints: number;
                    }>('/scan-pay/pay', {
                      method: 'POST',
                      token: session.accessToken,
                      body: {
                        payeeName,
                        payeeUpiOrCard: payeeUpi,
                        amount,
                        useBonusPoints,
                      },
                    });
                    const used = res?.transaction?.pointsUsed ?? (useBonusPoints ? Math.min(session.bonusPoints, Math.floor(amount * 0.1)) : 0);
                    const earned = res?.transaction?.pointsEarned ?? Math.max(5, Math.floor((amount - used) * 0.02));
                    const netPaid = res?.transaction?.netPaid ?? Math.max(1, amount - used);
                    const txnRef = res?.transaction?.txnRef ?? `SNP-${Date.now().toString().slice(-6)}`;

                    setSession((prev) =>
                      prev ? { ...prev, bonusPoints: res?.totalBonusPoints ?? prev.bonusPoints - used + earned } : prev,
                    );
                    setTransactions((prev) => [
                      {
                        id: `tx_${Date.now()}`,
                        orderNumber: txnRef,
                        title: payeeName,
                        gateway: 'SCAN_PAY',
                        amount: Number(netPaid),
                        status: 'SUCCESS',
                        invoiceNo: txnRef,
                        date: 'Just now',
                      },
                      ...prev,
                    ]);
                    setLoyaltyHistory((prev) => [
                      { id: `l_${Date.now()}`, type: 'EARN', points: earned, description: `Scan & Pay cashback (${txnRef})`, date: 'Just now' },
                      ...prev,
                    ]);
                    return `Recorded ₹${netPaid} to ${payeeName} (+${earned} pts)`;
                  }}
                />
              </View>
            )}

            {activeTab === 'Services' && (
              <View style={styles.tabPagePad}>
                <ServicesScreen
                  services={services}
                  kycVerified={session.kycStatus === 'VERIFIED'}
                  onSelectService={setSelectedService}
                  onStartKyc={() => {
                    setProfileSection('KYC');
                    setActiveTab('Profile');
                  }}
                />
              </View>
            )}

            {activeTab === 'Profile' && (
              <View style={styles.tabPagePad}>
                <ProfileScreen
                  session={session}
                  profileSection={profileSection}
                  setProfileSection={setProfileSection}
                  communities={communities}
                  loyaltyHistory={loyaltyHistory}
                  addresses={addresses}
                  onAddAddress={async (addr) => {
                    if (session.accessToken) {
                      await apiRequest('/users/me/addresses', {
                        method: 'POST',
                        token: session.accessToken,
                        body: addr,
                      });
                    }
                    setAddresses((prev) => [{ ...addr, id: `addr_${Date.now()}` }, ...prev]);
                  }}
                  onSaveLocalListing={async ({ occupation, locality, city, pincode, bio, phone }) => {
                    if (session.accessToken) {
                      await apiRequest('/users/me/profile', {
                        method: 'PATCH',
                        token: session.accessToken,
                        body: {
                          fullName: session.fullName,
                          occupation,
                          locality,
                          city,
                          pincode,
                          bio,
                          mobile: phone,
                          isDirectoryOpen: true,
                        },
                      });
                    }
                    setSession((prev) =>
                      prev ? { ...prev, occupation, locality, city, pincode, mobile: phone || prev.mobile } : prev,
                    );
                    setProviders((prev) => [
                      {
                        id: `self-${Date.now()}`,
                        name: session.fullName,
                        occupation,
                        category: occupation,
                        keywords: [occupation.toLowerCase(), bio.toLowerCase(), locality.toLowerCase()],
                        locality,
                        city,
                        pincode,
                        community: communities.find((c) => c.joined)?.name || 'Meenakshi Community',
                        phone,
                        rating: '5.0',
                        kycVerified: session.kycStatus === 'VERIFIED',
                        bio,
                      },
                      ...prev.filter((p) => p.name !== session.fullName),
                    ]);
                  }}
                  kycPan={kycPan}
                  setKycPan={setKycPan}
                  kycAadhaar={kycAadhaar}
                  setKycAadhaar={setKycAadhaar}
                  kycLocality={kycLocality}
                  setKycLocality={setKycLocality}
                  kycCity={kycCity}
                  setKycCity={setKycCity}
                  kycPincode={kycPincode}
                  setKycPincode={setKycPincode}
                  kycMsg={kycMsg}
                  onSaveKyc={handleSaveKyc}
                  memGateway={memGateway}
                  setMemGateway={setMemGateway}
                  memMsg={memMsg}
                  onActivateMembership={handleActivateMembership}
                  onOpenRewards={() => setShowLoyaltyModal(true)}
                  onOpenSupport={() => setShowSupportPage(true)}
                  onOpenLanguage={() => setShowLanguagePicker(true)}
                  scanCount={scanCount}
                  savedVouchers={savedVouchers}
                  onLogout={() => {
                    setShowSupportPage(false);
                    setShowNotificationsPage(false);
                    setSession(null);
                  }}
                />
              </View>
            )}
          </>
        )}
        </Animated.View>
      </ScrollView>

      <AnimatedTabBar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setShowSupportPage(false);
          setShowNotificationsPage(false);
          setActiveTab(tab);
        }}
      />

      <LoyaltyRewardsModal
        visible={showLoyaltyModal}
        bonusPoints={session.bonusPoints}
        referralCode={session.referralCode}
        onClose={() => setShowLoyaltyModal(false)}
        onApplyReferral={async (code) => {
          const res = await apiRequest<{ applied: boolean; pointsEarned?: number; bonusPoints?: number }>(
            '/loyalty/apply-referral',
            { method: 'POST', token: session.accessToken, body: { referralCode: code } },
          );
          const pts = res?.pointsEarned ?? 150;
          setSession((prev) => (prev ? { ...prev, bonusPoints: res?.bonusPoints ?? prev.bonusPoints + pts } : prev));
          setLoyaltyHistory((prev) => [
            { id: `l_${Date.now()}`, type: 'EARN', points: pts, description: `Applied referral ${code}`, date: 'Just now' },
            ...prev,
          ]);
        }}
      />

      <FinanceModal
        service={isFinanceService ? selectedService : null}
        kycVerified={session.kycStatus === 'VERIFIED'}
        onClose={() => setSelectedService(null)}
        onGoToKyc={() => {
          setProfileSection('KYC');
          setActiveTab('Profile');
        }}
        onEnrollOrPay={handleServiceTransact}
      />

      <BillsModal
        service={isBillService ? selectedService : null}
        onClose={() => setSelectedService(null)}
        onPayBill={handleServiceTransact}
      />

      <ShopModal
        visible={isShopService}
        accessToken={session.accessToken}
        service={isShopService ? selectedService : null}
        onClose={() => setSelectedService(null)}
        onOrderPlaced={(summary, amount) => {
          if (selectedService) {
            handleServiceTransact(selectedService, summary, amount);
          }
        }}
      />

      <CommunityWelcomeSheet
        visible={showWelcomeSheet}
        userName={session.fullName || 'Member'}
        onSaveOccupation={(occ) => {
          setSession((prev) => (prev ? { ...prev, occupation: occ } : prev));
        }}
        onContinue={() => setShowWelcomeSheet(false)}
      />
      </View>
      <SafeAreaView style={styles.safeBottom} edges={['bottom']} />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <I18nProvider>
        <AppShell />
      </I18nProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  splashSafe: {
    flex: 1,
    backgroundColor: COLORS.primary,
    ...(Platform.OS === 'web'
      ? {
          maxWidth: 460,
          width: '100%',
          height: '100dvh' as unknown as number,
          overflow: 'hidden',
          alignSelf: 'center',
        }
      : {}),
  },
  safeTop: {
    flex: 1,
    backgroundColor: COLORS.primary,
    ...(Platform.OS === 'web'
      ? {
          maxWidth: 460,
          width: '100%',
          height: '100dvh' as unknown as number,
          overflow: 'hidden',
          alignSelf: 'center',
          borderLeftWidth: 1,
          borderRightWidth: 1,
          borderColor: COLORS.border,
        }
      : {}),
  },
  safeInner: {
    flex: 1,
    backgroundColor: COLORS.canvas,
  },
  safeBottom: {
    backgroundColor: COLORS.white,
  },
  safe: {
    flex: 1,
    backgroundColor: COLORS.canvas,
    ...(Platform.OS === 'web'
      ? {
          maxWidth: 460,
          width: '100%',
          height: '100dvh' as unknown as number,
          overflow: 'hidden',
          alignSelf: 'center',
          borderLeftWidth: 1,
          borderRightWidth: 1,
          borderColor: COLORS.border,
        }
      : {}),
  },
  scrollView: { flex: 1, minHeight: 0, backgroundColor: COLORS.canvas },
  scroll: { paddingBottom: 32 },
  tabPagePad: { paddingHorizontal: 16, paddingTop: 14 },

  supportTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  supportTopTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '700', fontFamily: FONTS.heading },

  subTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 11,
    gap: 10,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.16,
    shadowRadius: 8,
    elevation: 4,
    overflow: 'hidden',
    position: 'relative',
  },
  subTopCircleBtn: {
    width: 44,
    height: 44,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  subTopUserWrap: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  subTopAvatar: {
    width: 42,
    height: 42,
    borderRadius: 999,
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1.5,
    borderColor: COLORS.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subTopUserName: { color: '#FFFFFF', fontSize: 16.5, fontWeight: '700', fontFamily: FONTS.heading, letterSpacing: -0.2 },
  subTopUserMeta: { color: 'rgba(255,249,240,0.88)', fontSize: 13, fontWeight: '500', fontFamily: FONTS.body, marginTop: 1 },
});
