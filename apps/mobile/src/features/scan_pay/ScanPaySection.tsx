import React, { useState } from 'react';
import {
  Linking,
  Platform,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { QrCodeSvg } from '../../shared/components/QrCodeSvg';
import { COLORS } from '../../shared/theme';
import { MobileTransaction } from '../../shared/types';

interface Props {
  bonusPoints: number;
  transactions: MobileTransaction[];
  onRecordPayment: (payload: {
    payeeName: string;
    payeeUpi: string;
    amount: number;
    useBonusPoints: boolean;
  }) => Promise<string>;
}

export const ScanPaySection: React.FC<Props> = ({
  bonusPoints,
  transactions,
  onRecordPayment,
}) => {
  const [permission, requestPermission] = useCameraPermissions();
  const [cameraOpen, setCameraOpen] = useState(false);

  const [payeeName, setPayeeName] = useState('Sri Lakshmi Provision Store');
  const [payeeUpi, setPayeeUpi] = useState('lakshmistore@okaxis');
  const [payAmount, setPayAmount] = useState('450');
  const [redeemPoints, setRedeemPoints] = useState(true);
  const [statusMsg, setStatusMsg] = useState('');

  const numericAmount = Number(payAmount) || 0;
  const discountPts = redeemPoints ? Math.min(bonusPoints, Math.floor(numericAmount * 0.1)) : 0;
  const netPay = Math.max(1, numericAmount - discountPts);

  const upiQuery = `pa=${encodeURIComponent(payeeUpi.trim())}&pn=${encodeURIComponent(payeeName.trim() || 'Merchant')}&am=${netPay.toFixed(2)}&cu=INR&tn=${encodeURIComponent('Meenakshi Community Scan & Pay')}`;
  const upiUri = `upi://pay?${upiQuery}`;

  const handleBarcodeScanned = ({ data }: { data: string }) => {
    setCameraOpen(false);
    if (data.startsWith('upi://pay')) {
      try {
        const parsed = new URL(data);
        const pa = parsed.searchParams.get('pa');
        const pn = parsed.searchParams.get('pn');
        const am = parsed.searchParams.get('am');
        if (pa) setPayeeUpi(pa);
        if (pn) setPayeeName(pn);
        if (am) setPayAmount(am);
        setStatusMsg(`Scanned UPI ID: ${pa || data}`);
      } catch {
        setStatusMsg(`Scanned QR: ${data}`);
      }
    } else {
      setPayeeUpi(data);
      setStatusMsg(`Scanned QR payload: ${data}`);
    }
  };

  const openCameraScanner = async () => {
    if (!permission?.granted) {
      const res = await requestPermission();
      if (!res.granted) {
        setStatusMsg('Camera permission denied. Enter UPI ID below or enable camera.');
        return;
      }
    }
    setCameraOpen(true);
  };

  const launchUpiApp = async (app: 'GPAY' | 'PHONEPE' | 'PAYTM' | 'ANY') => {
    const receiptMsg = await onRecordPayment({
      payeeName: payeeName.trim() || 'Merchant',
      payeeUpi: payeeUpi.trim() || 'merchant@upi',
      amount: numericAmount,
      useBonusPoints: redeemPoints,
    });

    const targetUrl =
      app === 'GPAY'
        ? Platform.OS === 'ios'
          ? `gpay://upi/pay?${upiQuery}`
          : `tez://upi/pay?${upiQuery}`
        : app === 'PHONEPE'
          ? `phonepe://pay?${upiQuery}`
          : app === 'PAYTM'
            ? `paytmmp://pay?${upiQuery}`
            : upiUri;

    try {
      const supported = await Linking.canOpenURL(targetUrl);
      if (supported) {
        await Linking.openURL(targetUrl);
      } else if (app !== 'ANY' && (await Linking.canOpenURL(upiUri))) {
        await Linking.openURL(upiUri);
      } else {
        setStatusMsg(`${receiptMsg} · Scan the generated QR above using ${app} on your phone.`);
        return;
      }
    } catch {
      // Fallback status shown cleanly on desktop web
    }
    setStatusMsg(receiptMsg);
  };

  const handleSharePayment = async () => {
    try {
      await Share.share({
        title: `Pay ₹${netPay} to ${payeeName}`,
        message: `Pay ₹${netPay} to ${payeeName} (${payeeUpi}) via Google Pay / PhonePe / Paytm:\n${upiUri}`,
        url: upiUri,
      });
    } catch {
      setStatusMsg(`UPI Link ready to copy/share: ${upiUri}`);
    }
  };

  return (
    <View>
      <View style={styles.headerRow}>
        <Text style={styles.pageHeader}>Scan & Pay</Text>
        <TouchableOpacity
          style={styles.scanToggleBtn}
          onPress={() => (cameraOpen ? setCameraOpen(false) : openCameraScanner())}
        >
          <Text style={styles.scanToggleText}>{cameraOpen ? 'Close camera' : 'Open camera'}</Text>
        </TouchableOpacity>
      </View>

      {cameraOpen ? (
        <View style={styles.cameraContainer}>
          <CameraView
            style={styles.cameraView}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={handleBarcodeScanned}
          />
          <Text style={styles.cameraOverlayText}>Point camera at any Google Pay / PhonePe / UPI QR</Text>
        </View>
      ) : (
        <View style={styles.qrDisplayCard}>
          <Text style={styles.qrHeaderTitle}>Your UPI payment QR</Text>
          <QrCodeSvg value={upiUri} size={136} color={COLORS.navy} />
          <Text style={styles.qrPayeeLabel}>{payeeName}</Text>
          <Text style={styles.qrUpiLabel}>
            {payeeUpi} · ₹{netPay}
          </Text>
        </View>
      )}

      <View style={styles.whiteCard}>
        <Text style={styles.label}>Merchant / payee name</Text>
        <TextInput style={styles.input} value={payeeName} onChangeText={setPayeeName} />

        <Text style={styles.label}>UPI ID</Text>
        <TextInput
          style={styles.input}
          value={payeeUpi}
          onChangeText={setPayeeUpi}
          autoCapitalize="none"
          placeholder="merchant@okaxis"
          placeholderTextColor={COLORS.muted}
        />

        <Text style={styles.label}>Amount (₹)</Text>
        <TextInput
          style={[styles.input, styles.amountInput]}
          value={payAmount}
          onChangeText={setPayAmount}
          keyboardType="numeric"
        />

        <TouchableOpacity style={styles.pointsToggle} onPress={() => setRedeemPoints(!redeemPoints)}>
          <Text style={styles.pointsToggleText}>
            {redeemPoints ? 'Redeem' : 'Skip'} {bonusPoints} bonus points
          </Text>
          <View style={styles.discountBadge}>
            <Text style={styles.discountBadgeText}>Save ₹{discountPts}</Text>
          </View>
        </TouchableOpacity>

        {statusMsg ? <Text style={styles.successMsg}>{statusMsg}</Text> : null}

        <Text style={styles.upiLaunchLabel}>Pay with your UPI app</Text>
        <View style={styles.upiAppsRow}>
          <TouchableOpacity style={styles.upiChip} onPress={() => launchUpiApp('GPAY')}>
            <Text style={styles.upiChipText}>Google{'\n'}Pay</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.upiChip} onPress={() => launchUpiApp('PHONEPE')}>
            <Text style={styles.upiChipText}>PhonePe</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.upiChip} onPress={() => launchUpiApp('PAYTM')}>
            <Text style={styles.upiChipText}>Paytm</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity style={[styles.primaryBtn, { flex: 1 }]} onPress={() => launchUpiApp('ANY')}>
            <Text style={styles.primaryBtnText}>Pay ₹{netPay} via UPI</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.shareBtn} onPress={handleSharePayment}>
            <Text style={styles.shareBtnText}>Share</Text>
          </TouchableOpacity>
        </View>
      </View>

      {transactions.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Recent payments</Text>
          {transactions.slice(0, 5).map((t) => (
            <View key={t.id} style={styles.txnCard}>
              <View style={{ flex: 1 }}>
                <Text style={styles.txnTitle}>{t.title}</Text>
                <Text style={styles.txnMeta}>
                  {t.orderNumber} · {t.date}
                </Text>
              </View>
              <Text style={styles.txnAmount}>₹{t.amount}</Text>
            </View>
          ))}
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  pageHeader: { fontSize: 27, fontWeight: '800', color: COLORS.text, letterSpacing: -0.3 },
  scanToggleBtn: { backgroundColor: COLORS.navy, paddingHorizontal: 18, paddingVertical: 10, borderRadius: 99 },
  scanToggleText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13.5 },
  cameraContainer: { borderRadius: 22, overflow: 'hidden', backgroundColor: COLORS.navy, marginBottom: 14 },
  cameraView: { width: '100%', height: 240 },
  cameraOverlayText: { color: '#FFFFFF', textAlign: 'center', paddingVertical: 10, fontSize: 12, fontWeight: '700' },
  qrDisplayCard: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    marginBottom: 14,
    shadowColor: COLORS.navy,
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  qrHeaderTitle: { fontSize: 14.5, fontWeight: '700', color: COLORS.muted, marginBottom: 8 },
  qrPayeeLabel: { fontSize: 16, fontWeight: '800', color: COLORS.text, marginTop: 10, textAlign: 'center' },
  qrUpiLabel: { fontSize: 13.5, color: COLORS.accent, fontWeight: '700', marginTop: 2 },
  whiteCard: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 14,
    shadowColor: COLORS.navy,
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  label: { fontSize: 12.5, fontWeight: '600', color: COLORS.muted, marginBottom: 6, marginTop: 4 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    backgroundColor: COLORS.inputBg,
    color: COLORS.text,
    marginBottom: 10,
    fontWeight: '500',
  },
  amountInput: { fontSize: 22, fontWeight: '800', paddingVertical: 11 },
  pointsToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.amberBg,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginTop: 4,
    marginBottom: 12,
  },
  pointsToggleText: { fontWeight: '700', fontSize: 14.5, color: COLORS.text, flex: 1 },
  discountBadge: { backgroundColor: COLORS.successBg, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 99 },
  discountBadgeText: { color: COLORS.success, fontWeight: '700', fontSize: 12.5 },
  successMsg: {
    backgroundColor: COLORS.successBg,
    color: COLORS.success,
    fontWeight: '700',
    fontSize: 12.5,
    padding: 11,
    borderRadius: 12,
    marginBottom: 10,
  },
  upiLaunchLabel: { fontSize: 12.5, fontWeight: '600', color: COLORS.muted, marginBottom: 8 },
  upiAppsRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  upiChip: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.inputBg,
  },
  upiChipText: { fontSize: 13, fontWeight: '700', color: COLORS.text, textAlign: 'center', lineHeight: 17 },
  actionRow: { flexDirection: 'row', gap: 10 },
  primaryBtn: { backgroundColor: COLORS.navy, borderRadius: 14, paddingVertical: 15, alignItems: 'center', justifyContent: 'center' },
  primaryBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 15 },
  shareBtn: { backgroundColor: COLORS.primaryLight, borderRadius: 14, paddingHorizontal: 22, alignItems: 'center', justifyContent: 'center' },
  shareBtnText: { color: COLORS.navy, fontWeight: '800', fontSize: 14.5 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text, marginTop: 6, marginBottom: 10 },
  txnCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 10,
  },
  txnTitle: { fontSize: 14.5, fontWeight: '700', color: COLORS.text },
  txnMeta: { fontSize: 12, color: COLORS.muted, marginTop: 2 },
  txnAmount: { fontWeight: '800', fontSize: 16, color: COLORS.success },
});
