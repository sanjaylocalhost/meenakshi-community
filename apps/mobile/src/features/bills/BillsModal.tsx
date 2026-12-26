import React, { useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../../shared/theme';
import { MobileService } from '../../shared/types';

interface Props {
  service: MobileService | null;
  onClose: () => void;
  onPayBill: (service: MobileService, summary: string, amount: number) => void;
}

const BILL_CATEGORIES = ['Mobile', 'DTH', 'Electricity', 'Water / Gas'] as const;

export const BillsModal: React.FC<Props> = ({ service, onClose, onPayBill }) => {
  const isFastag = service?.slug === 'fastag';
  const [billType, setBillType] = useState<(typeof BILL_CATEGORIES)[number]>('Mobile');
  const [consumerId, setConsumerId] = useState(isFastag ? 'KA01AB1234' : '9876543210');
  const [operator, setOperator] = useState(isFastag ? 'ICICI FASTag' : 'Jio / BESCOM');
  const [amount, setAmount] = useState(isFastag ? '500' : '299');

  if (!service) return null;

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
            {!isFastag && (
              <View style={styles.catRow}>
                {BILL_CATEGORIES.map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    style={[styles.catChip, billType === cat && styles.catChipActive]}
                    onPress={() => setBillType(cat)}
                  >
                    <Text style={[styles.catText, billType === cat && styles.catTextActive]}>{cat}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            <Text style={styles.label}>
              {isFastag ? 'Vehicle Registration Number' : `${billType} Consumer / Mobile Number`}
            </Text>
            <TextInput style={styles.input} value={consumerId} onChangeText={setConsumerId} />

            <Text style={styles.label}>{isFastag ? 'Issuer Bank' : 'Operator / Biller'}</Text>
            <TextInput style={styles.input} value={operator} onChangeText={setOperator} />

            <Text style={styles.label}>Amount (₹)</Text>
            <TextInput style={styles.input} value={amount} onChangeText={setAmount} keyboardType="numeric" />

            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={() => {
                const amt = Number(amount) || 299;
                onPayBill(
                  service,
                  `${isFastag ? 'FASTag' : billType} (${operator} · ${consumerId})`,
                  amt,
                );
                onClose();
              }}
            >
              <Text style={styles.primaryBtnText}>Pay ₹{amount} Now</Text>
            </TouchableOpacity>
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
  catRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  catChip: {
    backgroundColor: COLORS.inputBg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 99,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  catChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  catText: { fontSize: 12, fontWeight: '700', color: COLORS.text },
  catTextActive: { color: '#FFFFFF' },
  label: { fontSize: 12, fontWeight: '700', color: COLORS.text, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 10, padding: 11, fontSize: 14, marginBottom: 12, backgroundColor: '#F8FAFC' },
  primaryBtn: { backgroundColor: COLORS.primary, borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 6 },
  primaryBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 14.5 },
});
