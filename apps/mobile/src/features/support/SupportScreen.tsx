import React, { useState } from 'react';
import {
  Linking,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { apiRequest } from '../../core/api';
import { useI18n } from '../../core/i18n';
import {
  ChatBubbleIcon,
  MailOutlineIcon,
  PhoneIcon,
  QuestionCircleIcon,
} from '../../shared/components/AppIcons';
import { COLORS } from '../../shared/theme';
import { SupportTicketItem } from '../../shared/types';

interface Props {
  accessToken: string;
  tickets: SupportTicketItem[];
  onAddTicket: (t: SupportTicketItem) => void;
}

const FAQS = [
  { q: 'How do I get listed in local search?', a: 'Go to Profile -> Update KYC or My Local Business, fill your occupation (e.g. Carpenter, Doctor, Gold Shop) and locality.' },
  { q: 'How long does KYC approval take?', a: 'Admin CRM verifies PAN & Aadhaar details within 24 hours.' },
  { q: 'Can I redeem bonus points on Scan & Pay?', a: 'Yes, up to 10% of any Scan & Pay merchant bill can be paid using bonus points.' },
];

export const SupportScreen: React.FC<Props> = ({ accessToken, tickets, onAddTicket }) => {
  const { t } = useI18n();
  const [composeOpen, setComposeOpen] = useState(false);
  const [faqOpen, setFaqOpen] = useState(false);
  const [category, setCategory] = useState('PAYMENTS');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [statusNote, setStatusNote] = useState('');

  const handleSubmit = async () => {
    if (!subject.trim()) return;
    const res = accessToken
      ? await apiRequest<{ id: string; ticketNo: string }>('/support/tickets', {
          method: 'POST',
          token: accessToken,
          body: { category, subject: subject.trim(), description: description.trim() || subject.trim() },
        })
      : null;

    onAddTicket({
      id: res?.id || `t_${Date.now()}`,
      ticketNo: res?.ticketNo || `#T-${Math.floor(100 + Math.random() * 899)}`,
      category,
      subject: subject.trim(),
      description: description.trim(),
      status: 'IN_PROGRESS',
      updatedLabel: 'Just now',
    });
    setSubject('');
    setDescription('');
    setComposeOpen(false);
    setStatusNote('Complaint registered! Support team will respond shortly.');
  };

  return (
    <View>
      <Text style={styles.pageHeader}>{t.customerSupport}</Text>

      <TouchableOpacity style={styles.raiseBtn} onPress={() => setComposeOpen(true)}>
        <Text style={styles.raiseBtnText}>{t.raiseComplaint}</Text>
      </TouchableOpacity>

      {statusNote ? <Text style={styles.successMsg}>{statusNote}</Text> : null}

      <Text style={styles.sectionTitle}>{t.myTickets}</Text>
      {tickets.map((tk) => {
        const resolved = tk.status === 'RESOLVED' || tk.status === 'CLOSED';
        return (
          <View key={tk.id} style={styles.ticketCard}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={styles.ticketTitle}>
                {tk.ticketNo} {tk.subject}
              </Text>
              <Text style={styles.ticketMeta}>Updated {tk.updatedLabel}</Text>
            </View>
            <View style={[styles.statusPill, resolved ? styles.resolvedPill : styles.progressPill]}>
              <Text style={[styles.statusText, resolved ? styles.resolvedText : styles.progressText]}>
                {resolved ? 'Resolved' : 'In progress'}
              </Text>
            </View>
          </View>
        );
      })}

      <Text style={styles.sectionTitle}>{t.contactUs}</Text>
      <View style={styles.contactGrid}>
        <TouchableOpacity
          style={styles.contactCard}
          onPress={() => Linking.openURL('tel:+918040001234').catch(() => {})}
        >
          <View style={styles.contactIconBox}>
            <PhoneIcon size={22} color="#DC2626" />
          </View>
          <Text style={styles.contactLabel}>Call</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.contactCard}
          onPress={() => Linking.openURL('https://wa.me/918040001234').catch(() => {})}
        >
          <View style={styles.contactIconBox}>
            <ChatBubbleIcon size={22} color="#15803D" />
          </View>
          <Text style={styles.contactLabel}>WhatsApp</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.contactCard}
          onPress={() => Linking.openURL('mailto:support@meenakshicommunity.in').catch(() => {})}
        >
          <View style={styles.contactIconBox}>
            <MailOutlineIcon size={22} color="#475569" />
          </View>
          <Text style={styles.contactLabel}>Email</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.contactCard} onPress={() => setFaqOpen((prev) => !prev)}>
          <View style={styles.contactIconBox}>
            <QuestionCircleIcon size={22} color="#DC2626" />
          </View>
          <Text style={styles.contactLabel}>FAQ</Text>
        </TouchableOpacity>
      </View>

      {faqOpen && (
        <View style={styles.faqCard}>
          <Text style={styles.faqHeading}>Frequently Asked Questions</Text>
          {FAQS.map((item) => (
            <View key={item.q} style={styles.faqItem}>
              <Text style={styles.faqQ}>{item.q}</Text>
              <Text style={styles.faqA}>{item.a}</Text>
            </View>
          ))}
        </View>
      )}

      <Modal visible={composeOpen} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t.raiseComplaint}</Text>
              <TouchableOpacity onPress={() => setComposeOpen(false)}>
                <Text style={{ fontWeight: '800', fontSize: 16 }}>✕</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.label}>Category (PAYMENTS / KYC / SERVICES)</Text>
            <TextInput style={styles.input} value={category} onChangeText={setCategory} />
            <Text style={styles.label}>Subject *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Payment not reflected"
              value={subject}
              onChangeText={setSubject}
            />
            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, { minHeight: 80, textAlignVertical: 'top' }]}
              multiline
              placeholder="Describe your issue"
              value={description}
              onChangeText={setDescription}
            />
            <TouchableOpacity style={styles.raiseBtn} onPress={handleSubmit}>
              <Text style={styles.raiseBtnText}>Submit Ticket</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  pageHeader: { fontSize: 27, fontWeight: '800', color: COLORS.text, marginBottom: 14, letterSpacing: -0.3 },
  raiseBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    shadowColor: COLORS.primary,
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 2,
  },
  raiseBtnText: { color: '#FFFFFF', fontSize: 15.5, fontWeight: '800' },
  successMsg: {
    backgroundColor: COLORS.successBg,
    color: COLORS.success,
    fontWeight: '700',
    fontSize: 12.5,
    padding: 12,
    borderRadius: 12,
    marginTop: 12,
  },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text, marginTop: 18, marginBottom: 10 },
  ticketCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 10,
    shadowColor: COLORS.navy,
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  ticketTitle: { fontSize: 15.5, fontWeight: '800', color: COLORS.text, lineHeight: 21 },
  ticketMeta: { fontSize: 12.5, color: COLORS.muted, marginTop: 4 },
  statusPill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 99 },
  progressPill: { backgroundColor: COLORS.amberBg },
  resolvedPill: { backgroundColor: COLORS.successBg },
  statusText: { fontSize: 12, fontWeight: '800' },
  progressText: { color: COLORS.amberText },
  resolvedText: { color: COLORS.success },

  contactGrid: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  contactCard: { flex: 1, alignItems: 'center' },
  contactIconBox: {
    width: 58,
    height: 58,
    borderRadius: 16,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  contactLabel: { fontSize: 12.5, fontWeight: '700', color: COLORS.text },
  faqCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 16,
    marginTop: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  faqHeading: { fontSize: 16, fontWeight: '800', color: COLORS.text, marginBottom: 10 },
  faqItem: { marginBottom: 12 },
  faqQ: { fontSize: 13.5, fontWeight: '800', color: COLORS.primaryDark },
  faqA: { fontSize: 12.5, color: COLORS.muted, marginTop: 3, lineHeight: 18 },

  modalBackdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.55)', justifyContent: 'flex-end' },
  modalSheet: { backgroundColor: COLORS.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  modalTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  label: { fontSize: 12.5, fontWeight: '600', color: COLORS.muted, marginBottom: 5 },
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
});
