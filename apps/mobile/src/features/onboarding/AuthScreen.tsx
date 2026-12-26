import React, { useEffect, useState } from 'react';
import {
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { API_ROOT_URL, apiRequest, apiRequestDetailed } from '../../core/api';
import { MobileUserSession } from '../../core/auth';
import { AVAILABLE_LANGUAGES, useI18n } from '../../core/i18n';
import {
  EyeIcon,
  EyeOffIcon,
  GlobeIcon,
  LocationPinIcon,
} from '../../shared/components/AppIcons';
import { COLORS } from '../../shared/theme';
import {
  AuthSkylineIllustration,
  BottomWaveDecoration,
  GoogleGLogo,
  LockSvgIcon,
  MailSvgIcon,
  UserPlusSvgIcon,
  UserSvgIcon,
} from './AuthHeroIllustration';

WebBrowser.maybeCompleteAuthSession();

interface Props {
  onAuthenticated: (session: MobileUserSession) => void;
  onOpenLanguage?: () => void;
}

const BRAND_BLUE = '#0052E0';

export const AuthScreen: React.FC<Props> = ({ onAuthenticated, onOpenLanguage }) => {
  const { language } = useI18n();
  const [mode, setMode] = useState<'LOGIN' | 'REGISTER'>('LOGIN');
  const [email, setEmail] = useState('');
  const [googleName, setGoogleName] = useState('');
  const [locality, setLocality] = useState('');
  const [occupation, setOccupation] = useState('');
  const [otp, setOtp] = useState('');
  const [showOtp, setShowOtp] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [hintMsg, setHintMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [loading, setLoading] = useState(false);

  const currentLangLabel = AVAILABLE_LANGUAGES.find((l) => l.code === language)?.label || 'English';

  const completeFromQueryParams = (params: Record<string, string | undefined>) => {
    if (params.google_error) {
      setErrorMsg(params.google_error);
      return true;
    }
    const token = params.google_token;
    const gEmail = params.google_email;
    if (token && gEmail) {
      const membershipNo = params.membership_no || 'NOT_ACTIVE';
      onAuthenticated({
        accessToken: token,
        fullName: params.google_name || gEmail.split('@')[0],
        mobile: params.google_mobile || '',
        email: gEmail,
        referralCode: params.referral_code || 'UC-GOOG-101',
        bonusPoints: Number(params.bonus_points || 200),
        kycStatus: (params.kyc_status as MobileUserSession['kycStatus']) || 'NOT_SUBMITTED',
        hasActiveMembership: membershipNo !== 'NOT_ACTIVE',
        membershipNumber: membershipNo,
        googleLinked: true,
        locality: locality.trim() || undefined,
        occupation: occupation.trim() || undefined,
      });
      return true;
    }
    return false;
  };

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const sp = new URLSearchParams(window.location.search);
    const map: Record<string, string> = {};
    sp.forEach((v, k) => {
      map[k] = v;
    });
    if (completeFromQueryParams(map)) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }

    const onMessage = (ev: MessageEvent) => {
      if (ev.data?.type === 'UNITY_GOOGLE_AUTH' && typeof ev.data.redirectUrl === 'string') {
        try {
          const parsedUrl = new URL(ev.data.redirectUrl);
          const msgMap: Record<string, string> = {};
          parsedUrl.searchParams.forEach((v, k) => {
            msgMap[k] = v;
          });
          completeFromQueryParams(msgMap);
        } catch {
          // ignore invalid URL
        }
      }
    };
    window.addEventListener('message', onMessage);

    let bc: BroadcastChannel | undefined;
    if (typeof BroadcastChannel !== 'undefined') {
      bc = new BroadcastChannel('unity_google_auth');
      bc.onmessage = (ev) => onMessage(ev);
    }

    return () => {
      window.removeEventListener('message', onMessage);
      bc?.close();
    };
  }, []);

  const startGoogleOAuth = async () => {
    setErrorMsg('');
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      const baseParams = {
        target: 'mobile',
        redirect: window.location.origin,
        ...(mode === 'REGISTER' && referralCode.trim() ? { referralCode: referralCode.trim() } : {}),
      };
      const popupQp = new URLSearchParams({ ...baseParams, popup: '1' });
      const popupWin = window.open(
        `${API_ROOT_URL}/auth/google?${popupQp.toString()}`,
        'unity_google_oauth',
        'width=500,height=660,menubar=no,toolbar=no',
      );
      if (!popupWin) {
        const directQp = new URLSearchParams(baseParams);
        window.location.href = `${API_ROOT_URL}/auth/google?${directQp.toString()}`;
      }
      return;
    }

    setLoading(true);
    try {
      const returnUrl = Linking.createURL('/');
      const qp = new URLSearchParams({
        target: 'mobile',
        redirect: returnUrl,
        ...(mode === 'REGISTER' && referralCode.trim() ? { referralCode: referralCode.trim() } : {}),
      });
      const authUrl = `${API_ROOT_URL}/auth/google?${qp.toString()}`;
      const result = await WebBrowser.openAuthSessionAsync(authUrl, returnUrl);
      if (result.type === 'success' && result.url) {
        const parsed = Linking.parse(result.url);
        const qpMap: Record<string, string | undefined> = {};
        if (parsed.queryParams) {
          Object.entries(parsed.queryParams).forEach(([k, v]) => {
            qpMap[k] = Array.isArray(v) ? v[0] : v;
          });
        }
        if (!completeFromQueryParams(qpMap)) {
          setErrorMsg('Google redirect completed without token.');
        }
      } else if (result.type !== 'cancel' && result.type !== 'dismiss') {
        setErrorMsg('Use Google Email registration below or run "adb reverse tcp:5000 tcp:5000".');
      }
    } catch {
      setErrorMsg(`Cannot open Google browser flow via ${API_ROOT_URL}. Use Google Email registration below.`);
    } finally {
      setLoading(false);
    }
  };

  const handleNativeGoogleAccountRegister = async () => {
    if (!email.trim()) {
      setErrorMsg('Please enter your Google Gmail address.');
      return;
    }
    setLoading(true);
    setErrorMsg('');
    const res = await apiRequestDetailed<{
      accessToken: string;
      user: {
        email?: string;
        mobile?: string;
        referralCode?: string;
        bonusPoints?: number;
        kycStatus?: MobileUserSession['kycStatus'];
        profile?: { fullName?: string };
        memberships?: Array<{ status: string; membershipNumber: string }>;
      };
    }>('/auth/google', {
      method: 'POST',
      body: {
        email: email.trim().toLowerCase(),
        fullName: googleName.trim() || email.split('@')[0],
        referralCode: referralCode.trim() || undefined,
      },
    });

    if (!res.ok || !res.data?.accessToken) {
      setErrorMsg(res.error || `Cannot reach backend at ${API_ROOT_URL}`);
      setLoading(false);
      return;
    }

    if (locality.trim() || occupation.trim()) {
      await apiRequest('/users/me/profile', {
        method: 'PATCH',
        token: res.data.accessToken,
        body: {
          fullName: googleName.trim() || email.split('@')[0],
          occupation: occupation.trim() || undefined,
          locality: locality.trim() || undefined,
          isDirectoryOpen: true,
        },
      });
    }

    const activeMem = res.data.user?.memberships?.[0];
    onAuthenticated({
      accessToken: res.data.accessToken,
      fullName: res.data.user?.profile?.fullName || googleName.trim() || email.split('@')[0],
      mobile: res.data.user?.mobile || '',
      email: res.data.user?.email || email.trim().toLowerCase(),
      referralCode: res.data.user?.referralCode || 'UC-GOOG-101',
      bonusPoints: res.data.user?.bonusPoints ?? 200,
      kycStatus: res.data.user?.kycStatus || 'NOT_SUBMITTED',
      hasActiveMembership: activeMem?.status === 'ACTIVE',
      membershipNumber: activeMem?.membershipNumber || 'NOT_ACTIVE',
      googleLinked: true,
      locality: locality.trim() || undefined,
      occupation: occupation.trim() || undefined,
      isDirectoryOpen: true,
    });
    setLoading(false);
  };

  const handleSendEmailOtp = async () => {
    if (!email.trim()) {
      setErrorMsg('Please enter your registered email address.');
      return;
    }
    setLoading(true);
    setErrorMsg('');
    setHintMsg('');
    setShowOtp(false);
    const res = await apiRequestDetailed<{ devOtp?: string }>('/auth/email/request-otp', {
      method: 'POST',
      body: { email: email.trim().toLowerCase() },
    });
    if (!res.ok) {
      setErrorMsg(res.error || 'Email not registered. Please register with Google first.');
    } else {
      setOtpSent(true);
      if (res.data?.devOtp) {
        setOtp(res.data.devOtp);
        setHintMsg('6-digit verification code sent (masked for security · tap eye icon to view).');
      } else {
        setHintMsg('6-digit verification code sent to your email.');
      }
    }
    setLoading(false);
  };

  const handleVerifyEmailOtp = async () => {
    setLoading(true);
    setErrorMsg('');
    const res = await apiRequestDetailed<{
      accessToken: string;
      hasActiveMembership: boolean;
      user: {
        mobile?: string;
        email?: string;
        referralCode?: string;
        bonusPoints?: number;
        kycStatus?: MobileUserSession['kycStatus'];
        profile?: { fullName?: string; occupation?: string };
        memberships?: Array<{ status: string; membershipNumber: string }>;
      };
    }>('/auth/email/verify-otp', {
      method: 'POST',
      body: { email: email.trim().toLowerCase(), otp: otp.trim() },
    });

    if (!res.ok || !res.data?.accessToken) {
      setErrorMsg(res.error || 'Invalid or expired login code.');
      setLoading(false);
      return;
    }

    const activeMem = res.data.user?.memberships?.[0];
    onAuthenticated({
      accessToken: res.data.accessToken,
      fullName: res.data.user?.profile?.fullName || email.split('@')[0],
      mobile: res.data.user?.mobile || '',
      email: res.data.user?.email || email.trim().toLowerCase(),
      referralCode: res.data.user?.referralCode || 'UC-MEMBER',
      bonusPoints: res.data.user?.bonusPoints ?? 200,
      kycStatus: res.data.user?.kycStatus || 'NOT_SUBMITTED',
      hasActiveMembership: activeMem?.status === 'ACTIVE',
      membershipNumber: activeMem?.membershipNumber || 'NOT_ACTIVE',
      googleLinked: true,
      occupation: res.data.user?.profile?.occupation || undefined,
    });
    setLoading(false);
  };

  return (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.topSection}>
        {onOpenLanguage && (
          <View style={styles.langRow}>
            <TouchableOpacity style={styles.langPill} onPress={onOpenLanguage}>
              <GlobeIcon size={15} color={BRAND_BLUE} />
              <Text style={styles.langPillText}>{currentLangLabel}</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.heroHeader}>
          <Image
            source={require('../../assests/MC_logo2.png')}
            style={[
              styles.logoImage,
              Platform.OS === 'web' ? ({ mixBlendMode: 'multiply' } as unknown as object) : undefined,
            ]}
            resizeMode="contain"
          />
        </View>

        <AuthSkylineIllustration />

        <View style={styles.cardWrap}>
          <View style={styles.card}>
            <View style={styles.segment}>
              <TouchableOpacity
                style={[styles.segBtn, mode === 'LOGIN' && styles.segBtnActive]}
                onPress={() => {
                  setMode('LOGIN');
                  setErrorMsg('');
                  setHintMsg('');
                  setOtpSent(false);
                  setShowOtp(false);
                }}
              >
                <UserSvgIcon size={16} color={mode === 'LOGIN' ? '#FFFFFF' : '#475569'} />
                <Text style={[styles.segText, mode === 'LOGIN' && styles.segTextActive]}>Login</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.segBtn, mode === 'REGISTER' && styles.segBtnActive]}
                onPress={() => {
                  setMode('REGISTER');
                  setErrorMsg('');
                  setHintMsg('');
                  setOtpSent(false);
                  setShowOtp(false);
                }}
              >
                <UserPlusSvgIcon size={16} color={mode === 'REGISTER' ? '#FFFFFF' : '#475569'} />
                <Text style={[styles.segText, mode === 'REGISTER' && styles.segTextActive]}>Register</Text>
              </TouchableOpacity>
            </View>

            {mode === 'LOGIN' ? (
              <>
                <TouchableOpacity style={styles.googlePillBtn} onPress={startGoogleOAuth} disabled={loading}>
                  <GoogleGLogo size={20} />
                  <Text style={styles.googlePillText}>
                    {loading ? 'Opening Google...' : 'Continue with Google'}
                  </Text>
                </TouchableOpacity>

                <View style={styles.orRow}>
                  <View style={styles.orLine} />
                  <Text style={styles.orText}>or login with registered email</Text>
                  <View style={styles.orLine} />
                </View>

                <Text style={styles.label}>Registered Email</Text>
                <View style={styles.pillInputBox}>
                  <MailSvgIcon size={18} color="#64748B" />
                  <TextInput
                    style={styles.pillInput}
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    placeholder="yourname@gmail.com"
                    placeholderTextColor="#64748B"
                  />
                </View>

                {otpSent && (
                  <>
                    <Text style={styles.label}>6-digit Verification Code</Text>
                    <View style={styles.pillInputBox}>
                      <LockSvgIcon size={17} color="#64748B" />
                      <TextInput
                        style={styles.pillInput}
                        value={otp}
                        onChangeText={setOtp}
                        keyboardType="number-pad"
                        maxLength={6}
                        secureTextEntry={!showOtp}
                        placeholder="Enter 6-digit code"
                        placeholderTextColor="#64748B"
                      />
                      <TouchableOpacity
                        style={styles.eyeBtn}
                        onPress={() => setShowOtp((prev) => !prev)}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        accessibilityLabel={showOtp ? 'Hide verification code' : 'Show verification code'}
                      >
                        {showOtp ? <EyeOffIcon size={19} color="#475569" /> : <EyeIcon size={19} color="#475569" />}
                      </TouchableOpacity>
                    </View>
                  </>
                )}

                {hintMsg ? <Text style={styles.hint}>{hintMsg}</Text> : null}
                {errorMsg ? <Text style={styles.error}>{errorMsg}</Text> : null}

                <TouchableOpacity
                  style={styles.primaryPillBtn}
                  onPress={otpSent ? handleVerifyEmailOtp : handleSendEmailOtp}
                  disabled={loading}
                >
                  <Text style={styles.primaryPillText}>
                    {loading ? 'Please wait...' : otpSent ? 'Verify Code & Login' : 'Login with Email'}
                  </Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text style={styles.infoTitle}>Create your account with Google</Text>

                <Text style={styles.label}>Referral code (optional · +150 bonus pts)</Text>
                <View style={styles.pillInputBox}>
                  <UserSvgIcon size={17} color="#64748B" />
                  <TextInput
                    style={styles.pillInput}
                    value={referralCode}
                    onChangeText={setReferralCode}
                    autoCapitalize="characters"
                    placeholder="e.g. UC-PRIYA-101"
                    placeholderTextColor="#64748B"
                  />
                </View>

                <TouchableOpacity style={styles.googlePillBtn} onPress={startGoogleOAuth} disabled={loading}>
                  <GoogleGLogo size={20} />
                  <Text style={styles.googlePillText}>
                    {loading ? 'Opening Google...' : 'Register with Google'}
                  </Text>
                </TouchableOpacity>

                <View style={styles.orRow}>
                  <View style={styles.orLine} />
                  <Text style={styles.orText}>
                    {Platform.OS === 'web'
                      ? 'or Quick Register with Google Email (Local Dev)'
                      : 'or Direct LAN Google Register'}
                  </Text>
                  <View style={styles.orLine} />
                </View>

                <View style={styles.pillInputBox}>
                  <MailSvgIcon size={17} color="#64748B" />
                  <TextInput
                    style={styles.pillInput}
                    value={googleName}
                    onChangeText={setGoogleName}
                    placeholder="Full Name (from Google)"
                    placeholderTextColor="#64748B"
                  />
                </View>

                <View style={styles.pillInputBox}>
                  <MailSvgIcon size={17} color="#64748B" />
                  <TextInput
                    style={styles.pillInput}
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    placeholder="yourname@gmail.com"
                    placeholderTextColor="#64748B"
                  />
                </View>

                <View style={styles.pillInputBox}>
                  <LocationPinIcon size={17} color="#64748B" />
                  <TextInput
                    style={styles.pillInput}
                    value={locality}
                    onChangeText={setLocality}
                    placeholder="Your Locality (e.g. Jayanagar, Chickpet)"
                    placeholderTextColor="#64748B"
                  />
                </View>

                <View style={styles.pillInputBox}>
                  <UserSvgIcon size={17} color="#64748B" />
                  <TextInput
                    style={styles.pillInput}
                    value={occupation}
                    onChangeText={setOccupation}
                    placeholder="Occupation / Shop (optional: Carpenter, Doctor...)"
                    placeholderTextColor="#64748B"
                  />
                </View>

                {errorMsg ? <Text style={styles.error}>{errorMsg}</Text> : null}

                <TouchableOpacity
                  style={styles.primaryPillBtn}
                  onPress={handleNativeGoogleAccountRegister}
                  disabled={loading}
                >
                  <LockSvgIcon size={16} color="#FFFFFF" />
                  <Text style={styles.primaryPillText}>Save Google Registration to DB</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </View>

      <View style={styles.bottomSection}>
        <BottomWaveDecoration />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollView: { flex: 1, backgroundColor: '#F5F8FE' },
  container: {
    flexGrow: 1,
    justifyContent: 'space-between',
    backgroundColor: '#F5F8FE',
    paddingTop: 14,
  },
  topSection: { width: '100%' },
  bottomSection: { width: '100%' },
  langRow: { alignItems: 'flex-end', paddingHorizontal: 18, marginBottom: 4 },
  langPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE7F9',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  langPillText: { fontSize: 12, fontWeight: '700', color: BRAND_BLUE },
  heroHeader: { alignItems: 'center', paddingHorizontal: 20 },
  logoImage: { width: 196, height: 104, marginBottom: 4 },
  cardWrap: { paddingHorizontal: 18, marginTop: -12 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 26,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E5ECF8',
    shadowColor: '#0F172A',
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 4,
  },
  segment: {
    flexDirection: 'row',
    backgroundColor: '#EEF3FB',
    borderRadius: 999,
    padding: 4,
    marginBottom: 16,
  },
  segBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 11,
    borderRadius: 999,
  },
  segBtnActive: {
    backgroundColor: BRAND_BLUE,
    shadowColor: BRAND_BLUE,
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },
  segText: { fontSize: 14, fontWeight: '700', color: '#475569' },
  segTextActive: { color: '#FFFFFF' },
  googlePillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderWidth: 1.5,
    borderColor: BRAND_BLUE,
    borderRadius: 999,
    paddingVertical: 13,
    backgroundColor: '#FFFFFF',
  },
  googlePillText: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  orRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 11, gap: 8 },
  orLine: { flex: 1, height: 1, backgroundColor: '#E2E8F0' },
  orText: { fontSize: 11.5, color: '#475569', fontWeight: '600' },
  infoTitle: { fontSize: 16.5, fontWeight: '800', color: '#0F172A', marginBottom: 8 },
  label: { fontSize: 12.5, fontWeight: '700', color: '#1E293B', marginBottom: 5 },
  pillInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#EEF3FB',
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 3,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F5',
  },
  pillInput: { flex: 1, fontSize: 14.5, color: '#0F172A', paddingVertical: 10 },
  eyeBtn: { padding: 4, justifyContent: 'center', alignItems: 'center' },
  hint: { fontSize: 12, color: COLORS.success, fontWeight: '700', marginBottom: 10 },
  error: { fontSize: 12.5, color: COLORS.danger, fontWeight: '600', marginBottom: 10 },
  primaryPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: BRAND_BLUE,
    borderRadius: 999,
    paddingVertical: 14,
    marginTop: 4,
    shadowColor: BRAND_BLUE,
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },
  primaryPillText: { color: '#FFFFFF', fontWeight: '800', fontSize: 15 },
});
