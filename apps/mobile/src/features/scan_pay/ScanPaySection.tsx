import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Linking,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import Svg, { Path } from 'react-native-svg';
import { useReduceMotion } from '../../shared/hooks/useReduceMotion';
import { COLORS, FONTS, RADIUS, SHADOWS } from '../../shared/theme';
import { MobileTransaction } from '../../shared/types';

interface Props {
  bonusPoints: number;
  transactions: MobileTransaction[];
  onQrScanned?: () => void;
  onRecordPayment: (payload: {
    payeeName: string;
    payeeUpi: string;
    amount: number;
    useBonusPoints: boolean;
  }) => Promise<string>;
}

const TorchIcon: React.FC<{ on: boolean }> = ({ on }) => (
  <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
    <Path
      d="M9 2H15L14 7H10L9 2ZM8 7H16L14.5 11.5V21A1 1 0 0 1 13.5 22H10.5A1 1 0 0 1 9.5 21V11.5L8 7Z"
      fill={on ? '#FACC15' : 'none'}
      stroke={on ? '#FACC15' : '#FFFFFF'}
      strokeWidth={1.9}
      strokeLinejoin="round"
    />
  </Svg>
);

export const ScanPaySection: React.FC<Props> = ({
  bonusPoints,
  onQrScanned,
  onRecordPayment,
}) => {
  const [permission, requestPermission] = useCameraPermissions();
  const [mode, setMode] = useState<'SCAN' | 'PAY'>('SCAN');
  const [torchOn, setTorchOn] = useState(false);

  const [payeeName, setPayeeName] = useState('');
  const [payeeUpi, setPayeeUpi] = useState('');
  const [payAmount, setPayAmount] = useState('');
  const [note, setNote] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const reduceMotion = useReduceMotion();
  const scanLineAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (mode !== 'SCAN' || reduceMotion) return;
    scanLineAnim.setValue(0);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(scanLineAnim, {
          toValue: 1,
          duration: 1650,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(scanLineAnim, {
          toValue: 0,
          duration: 1650,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [mode, reduceMotion, scanLineAnim]);

  const numericAmount = Number(payAmount) || 0;
  const noteText = note.trim() || 'Meenakshi Community Scan & Pay';
  const upiParams = [
    `pa=${encodeURIComponent(payeeUpi.trim() || 'merchant@upi')}`,
    `pn=${encodeURIComponent(payeeName.trim() || 'Merchant')}`,
    ...(numericAmount > 0 ? [`am=${numericAmount.toFixed(2)}`] : []),
    `cu=INR`,
    `tn=${encodeURIComponent(noteText)}`,
  ].join('&');
  const upiUri = `upi://pay?${upiParams}`;

  const handleBarcodeScanned = ({ data }: { data: string }) => {
    onQrScanned?.();
    if (data.startsWith('upi://pay')) {
      try {
        const parsed = new URL(data);
        setPayeeUpi(parsed.searchParams.get('pa') || data);
        setPayeeName(parsed.searchParams.get('pn') || 'UPI Merchant');
        setPayAmount(parsed.searchParams.get('am') || '');
        setNote(parsed.searchParams.get('tn') || '');
      } catch {
        setPayeeUpi(data);
        setPayeeName('UPI Merchant');
      }
    } else {
      setPayeeUpi(data);
      setPayeeName('Scanned Payee');
    }
    setTorchOn(false);
    setMode('PAY');
  };

  const launchUpiApp = async (app: 'GPAY' | 'PHONEPE' | 'PAYTM' | 'ANY') => {
    if (numericAmount <= 0) {
      setStatusMsg('Please enter an amount greater than ₹0.');
      return;
    }

    const receiptMsg = await onRecordPayment({
      payeeName: payeeName.trim() || 'Merchant',
      payeeUpi: payeeUpi.trim() || 'merchant@upi',
      amount: numericAmount,
      useBonusPoints: false,
    });

    const targetUrl =
      app === 'GPAY'
        ? Platform.OS === 'ios'
          ? `gpay://upi/pay?${upiParams}`
          : `tez://upi/pay?${upiParams}`
        : app === 'PHONEPE'
          ? `phonepe://pay?${upiParams}`
          : app === 'PAYTM'
            ? `paytmmp://pay?${upiParams}`
            : upiUri;

    try {
      const supported = await Linking.canOpenURL(targetUrl);
      if (supported) {
        await Linking.openURL(targetUrl);
      } else if (app !== 'ANY' && (await Linking.canOpenURL(upiUri))) {
        await Linking.openURL(upiUri);
      }
    } catch {
      // ignore on web
    }
    setStatusMsg(receiptMsg);
  };

  const laserY = scanLineAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 224],
  });

  if (mode === 'SCAN') {
    if (!permission?.granted) {
      return (
        <View style={styles.permCard}>
          <Text style={styles.permTitle}>Scan & Pay</Text>
          <Text style={styles.permSub}>
            Allow camera access to scan any UPI QR code directly.
          </Text>
          <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
            <Text style={styles.permBtnText}>Enable Camera Scanner</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.manualLinkBtn}
            onPress={() => {
              setPayeeName('Sri Lakshmi Store');
              setPayeeUpi('lakshmistore@okaxis');
              setMode('PAY');
            }}
          >
            <Text style={styles.manualLinkText}>Enter UPI ID manually</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View style={styles.fullScanWrap}>
        <CameraView
          style={styles.fullCamera}
          facing="back"
          enableTorch={torchOn}
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
          onBarcodeScanned={handleBarcodeScanned}
        />

        {/* Subtle Dark Overlay with Gold Scanning Frame */}
        <View pointerEvents="none" style={styles.scanOverlay}>
          <Text style={styles.scanHeading}>Scan any UPI QR</Text>
          <View style={styles.scanFrame}>
            {!reduceMotion && (
              <Animated.View
                style={[styles.laser, { transform: [{ translateY: laserY }] }]}
              />
            )}
          </View>
          <Text style={styles.scanHint}>
            Google Pay · PhonePe · Paytm · BHIM
          </Text>
        </View>

        {/* Bottom Floating Torch & Manual Trigger */}
        <View style={styles.scanBottomControls}>
          <TouchableOpacity
            style={[styles.torchBtn, torchOn && styles.torchBtnOn]}
            onPress={() => setTorchOn((prev) => !prev)}
            accessibilityLabel={torchOn ? 'Turn off torch' : 'Turn on torch'}
          >
            <TorchIcon on={torchOn} />
            <Text style={[styles.torchLabel, torchOn && { color: '#FACC15' }]}>
              {torchOn ? 'Torch On' : 'Torch'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.enterUpiPill}
            onPress={() => {
              setTorchOn(false);
              setMode('PAY');
            }}
          >
            <Text style={styles.enterUpiText}>Enter UPI ID</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.payCard}>
      <View style={styles.payHeader}>
        <Text style={styles.payTitle}>Pay</Text>
        <TouchableOpacity
          style={styles.rescanPill}
          onPress={() => {
            setStatusMsg('');
            setMode('SCAN');
          }}
        >
          <Text style={styles.rescanText}>Scan Again</Text>
        </TouchableOpacity>
      </View>

      <TextInput
        style={styles.payeeInput}
        value={payeeName}
        onChangeText={setPayeeName}
        placeholder="Payee Name"
        placeholderTextColor={COLORS.muted}
      />
      <TextInput
        style={styles.upiInput}
        value={payeeUpi}
        onChangeText={setPayeeUpi}
        autoCapitalize="none"
        placeholder="UPI ID (e.g. name@okaxis)"
        placeholderTextColor={COLORS.muted}
      />

      <View style={styles.amountBox}>
        <Text style={styles.rupee}>₹</Text>
        <TextInput
          style={styles.amountInput}
          value={payAmount}
          onChangeText={(v) => setPayAmount(v.replace(/[^0-9.]/g, ''))}
          keyboardType="decimal-pad"
          placeholder="Enter amount"
          placeholderTextColor="#9AA5B1"
        />
      </View>

      <TextInput
        style={styles.noteInput}
        value={note}
        onChangeText={setNote}
        placeholder="Add a message (optional)"
        placeholderTextColor="#9AA5B1"
      />

      {statusMsg ? <Text style={styles.statusMsg}>{statusMsg}</Text> : null}

      <TouchableOpacity
        style={[styles.proceedBtn, numericAmount <= 0 && styles.proceedBtnDisabled]}
        onPress={() => launchUpiApp('ANY')}
      >
        <Text style={[styles.proceedText, numericAmount <= 0 && { color: '#6B7280' }]}>
          {numericAmount > 0 ? `Proceed To Pay ₹${numericAmount}` : 'Proceed To Pay'}
        </Text>
      </TouchableOpacity>

      <View style={styles.upiRow}>
        <TouchableOpacity style={styles.upiChip} onPress={() => launchUpiApp('GPAY')}>
          <Text style={styles.upiChipText}>Google Pay</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.upiChip} onPress={() => launchUpiApp('PHONEPE')}>
          <Text style={styles.upiChipText}>PhonePe</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.upiChip} onPress={() => launchUpiApp('PAYTM')}>
          <Text style={styles.upiChipText}>Paytm</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.ptsNote}>
        Available community rewards: {bonusPoints} bonus pts
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  fullScanWrap: {
    height: 520,
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: '#042C1F',
    position: 'relative',
  },
  fullCamera: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  scanOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(4,44,31,0.28)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 60,
  },
  scanHeading: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '700',
    fontFamily: FONTS.heading,
    marginBottom: 20,
  },
  scanFrame: {
    width: 232,
    height: 232,
    borderRadius: 22,
    borderWidth: 3.5,
    borderColor: COLORS.gold,
    overflow: 'hidden',
  },
  laser: {
    width: '100%',
    height: 3,
    backgroundColor: '#FACC15',
    shadowColor: '#FACC15',
    shadowOpacity: 0.95,
    shadowRadius: 8,
  },
  scanHint: {
    color: '#FFF9F0',
    fontSize: 13,
    fontWeight: '600',
    fontFamily: FONTS.body,
    marginTop: 18,
  },
  scanBottomControls: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  torchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(0,0,0,0.52)',
    borderRadius: RADIUS.pill,
    paddingHorizontal: 18,
    minHeight: 46,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  torchBtnOn: {
    borderColor: '#FACC15',
    backgroundColor: 'rgba(11,110,79,0.75)',
  },
  torchLabel: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    fontFamily: FONTS.body,
  },
  enterUpiPill: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 18,
    minHeight: 46,
    justifyContent: 'center',
  },
  enterUpiText: {
    color: COLORS.primaryDark,
    fontSize: 14,
    fontWeight: '700',
    fontFamily: FONTS.body,
  },
  permCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  permTitle: { fontSize: 20, fontWeight: '700', color: COLORS.text, fontFamily: FONTS.heading },
  permSub: { fontSize: 14, color: COLORS.muted, textAlign: 'center', marginTop: 8, fontFamily: FONTS.body },
  permBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 24,
    minHeight: 48,
    justifyContent: 'center',
    marginTop: 18,
  },
  permBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15, fontFamily: FONTS.heading },
  manualLinkBtn: { marginTop: 14, padding: 8 },
  manualLinkText: { color: COLORS.primary, fontWeight: '700', fontSize: 14, fontFamily: FONTS.body },

  payCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  payHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  payTitle: { fontSize: 20, fontWeight: '700', color: COLORS.text, fontFamily: FONTS.heading },
  rescanPill: { backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.pill, paddingHorizontal: 14, minHeight: 38, justifyContent: 'center' },
  rescanText: { color: COLORS.primary, fontWeight: '700', fontSize: 13, fontFamily: FONTS.body },
  payeeInput: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    fontFamily: FONTS.heading,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingVertical: 8,
    marginBottom: 8,
  },
  upiInput: {
    fontSize: 14,
    color: COLORS.muted,
    fontFamily: FONTS.body,
    paddingVertical: 6,
    marginBottom: 14,
  },
  amountBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    borderRadius: 14,
    paddingHorizontal: 14,
    minHeight: 56,
    backgroundColor: COLORS.inputBg,
    marginBottom: 12,
  },
  rupee: { fontSize: 22, fontWeight: '700', color: COLORS.text, marginRight: 8, fontFamily: FONTS.heading },
  amountInput: { flex: 1, fontSize: 22, fontWeight: '700', color: COLORS.text, fontFamily: FONTS.heading },
  noteInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    minHeight: 46,
    fontSize: 14.5,
    color: COLORS.text,
    backgroundColor: COLORS.inputBg,
    marginBottom: 12,
    fontFamily: FONTS.body,
  },
  statusMsg: {
    backgroundColor: COLORS.successBg,
    color: COLORS.primaryDark,
    fontWeight: '600',
    fontSize: 13,
    padding: 10,
    borderRadius: 10,
    marginBottom: 12,
    fontFamily: FONTS.body,
  },
  proceedBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.soft,
  },
  proceedBtnDisabled: { backgroundColor: '#E5E7EB', shadowOpacity: 0, elevation: 0 },
  proceedText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16, fontFamily: FONTS.heading },
  upiRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  upiChip: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    borderRadius: 12,
    minHeight: 42,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primaryLight,
  },
  upiChipText: { fontSize: 12.5, fontWeight: '700', color: COLORS.primaryDark, fontFamily: FONTS.body },
  ptsNote: { fontSize: 12, color: COLORS.muted, textAlign: 'center', marginTop: 12, fontFamily: FONTS.body },
});
