import React, { useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../../shared/theme';
import { MobileService } from '../../shared/types';

interface Props {
  service: MobileService | null;
  kycVerified: boolean;
  onClose: () => void;
  onGoToKyc: () => void;
  onEnrollOrPay: (service: MobileService, summary: string, amount: number) => void;
}

const PLAN_PRESETS: Record<string, Array<{ label: string; amount: string }>> = {
  chits: [
    { label: '₹1L Group (20 mos)', amount: '5000' },
    { label: '₹2L Group (20 mos)', amount: '10000' },
  ],
  gold: [
    { label: '22K Swarna ₹2,000/mo', amount: '2000' },
    { label: '22K Swarna ₹5,000/mo', amount: '5000' },
  ],
  loans: [
    { label: 'MSME Loan ₹50,000', amount: '50000' },
    { label: 'Personal Loan ₹25,000', amount: '25000' },
  ],
  pigmy: [
    { label: 'Daily ₹100 Pigmy', amount: '100' },
    { label: 'Daily ₹500 Pigmy', amount: '500' },
  ],
  insurance: [
    { label: 'Family Health Cover', amount: '6500' },
    { label: 'Shop / Motor Policy', amount: '3200' },
  ],
  investments: [
    { label: 'Monthly Equity SIP', amount: '2500' },
    { label: 'Co-op Fixed Deposit', amount: '10000' },
  ],
  travel: [
    { label: 'Temple & Heritage Tour', amount: '4500' },
    { label: 'Family Holiday Plan', amount: '9000' },
  ],
};

export const FinanceModal: React.FC<Props> = ({
  service,
  kycVerified,
  onClose,
  onGoToKyc,
  onEnrollOrPay,
}) => {
  const [amountInput, setAmountInput] = useState('5000');
  const [refInput, setRefInput] = useState('Standard Plan');

  if (!service) return null;
  const blockedByKyc = service.requiresKyc && !kycVerified;
  const presets = PLAN_PRESETS[service.slug] || [];

  return (
    <Modal visible={Boolean(service)} animationType="slide" transparent>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <Text style={styles.partner}>{service.partner}</Text>
              <Text style={styles.title}>{service.name}</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={{ fontWeight: '800', color: COLORS.text }}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView>
            <Text style={styles.desc}>{service.shortDesc}</Text>
            <View style={styles.regNote}>
              <Text style={styles.regNoteText}>Compliance: {service.regulatoryNote}</Text>
            </View>

            {blockedByKyc ? (
              <View style={styles.kycBlock}>
                <Text style={styles.kycTitle}>KYC Verification Required</Text>
                <Text style={styles.kycSub}>
                  Community membership alone does not grant access to regulated financial products. Please complete KYC in Profile.
                </Text>
                <TouchableOpacity
                  style={styles.kycGoBtn}
                  onPress={() => {
                    onClose();
                    onGoToKyc();
                  }}
                >
                  <Text style={styles.kycGoText}>Complete KYC Now</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View>
                {presets.length > 0 && (
                  <View style={styles.presetRow}>
                    {presets.map((p) => (
                      <TouchableOpacity
                        key={p.label}
                        style={[styles.presetChip, refInput === p.label && styles.presetChipActive]}
                        onPress={() => {
                          setRefInput(p.label);
                          setAmountInput(p.amount);
                        }}
                      >
                        <Text style={[styles.presetText, refInput === p.label && styles.presetTextActive]}>
                          {p.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}

                <Text style={styles.label}>Plan / Reference Note</Text>
                <TextInput
                  style={styles.input}
                  value={refInput}
                  onChangeText={setRefInput}
                  placeholder="Enter plan or reference"
                />
                <Text style={styles.label}>Amount (₹)</Text>
                <TextInput
                  style={styles.input}
                  value={amountInput}
                  onChangeText={setAmountInput}
                  keyboardType="numeric"
                />
                <TouchableOpacity
                  style={styles.primaryBtn}
                  onPress={() => {
                    const amt = Number(amountInput) || 1000;
                    onEnrollOrPay(service, `${service.name} (${refInput})`, amt);
                    onClose();
                  }}
                >
                  <Text style={styles.primaryBtnText}>
                    {service.enrolled ? `Pay / Transact ₹${amountInput}` : `Enroll & Proceed (₹${amountInput})`}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.5)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: COLORS.white, borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 20, maxHeight: '85%' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  partner: { fontSize: 11, fontWeight: '700', color: COLORS.primary, textTransform: 'uppercase' },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.text, marginTop: 2 },
  closeBtn: { padding: 8, backgroundColor: '#F1F5F9', borderRadius: 99 },
  desc: { fontSize: 13.5, color: COLORS.muted, marginBottom: 12 },
  regNote: { backgroundColor: COLORS.primaryLight, padding: 10, borderRadius: 10, marginBottom: 14 },
  regNoteText: { fontSize: 12, color: COLORS.primaryDark, fontWeight: '600' },
  kycBlock: { backgroundColor: COLORS.warningBg, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: '#FDE68A' },
  kycTitle: { fontSize: 14, fontWeight: '800', color: COLORS.warning, marginBottom: 4 },
  kycSub: { fontSize: 12.5, color: '#92400E', lineHeight: 18 },
  kycGoBtn: { backgroundColor: COLORS.primary, borderRadius: 10, paddingVertical: 10, alignItems: 'center', marginTop: 12 },
  kycGoText: { color: '#FFFFFF', fontWeight: '800', fontSize: 13 },
  presetRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  presetChip: {
    flex: 1,
    backgroundColor: COLORS.inputBg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 10,
    alignItems: 'center',
  },
  presetChipActive: { backgroundColor: COLORS.primaryLight, borderColor: COLORS.primary },
  presetText: { fontSize: 12, fontWeight: '700', color: COLORS.text, textAlign: 'center' },
  presetTextActive: { color: COLORS.primaryDark },
  label: { fontSize: 12, fontWeight: '700', color: COLORS.text, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 10, padding: 11, fontSize: 14, marginBottom: 12, backgroundColor: '#F8FAFC' },
  primaryBtn: { backgroundColor: COLORS.primary, borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 6 },
  primaryBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14.5 },
});
