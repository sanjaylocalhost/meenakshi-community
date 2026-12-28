import React, { useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { COLORS, FONTS, RADIUS, SHADOWS } from '../../shared/theme';

interface FestivalDate {
  id: string;
  month: string;
  day: string;
  name: string;
  desc: string;
  tag: string;
  color: string;
}

const FESTIVALS_2027: FestivalDate[] = [
  { id: 'f1', month: 'JAN', day: '14', name: 'Thai Pongal & Makar Sankranti', desc: 'Harvest celebration, kolam & sweet pongal meet', tag: 'Major', color: '#0B6E4F' },
  { id: 'f2', month: 'APR', day: '07', name: 'Ugadi / Gudi Padwa', desc: 'Traditional new year prayers & neem-jaggery prasad', tag: 'New Year', color: '#8E1F3F' },
  { id: 'f3', month: 'APR', day: '15', name: 'Sri Rama Navami', desc: 'Bhajans, panakam & community annadanam', tag: 'Pooja', color: '#9B6B00' },
  { id: 'f4', month: 'SEP', day: '04', name: 'Ganesh Chaturthi', desc: 'Clay idol worship, cultural evening & modak', tag: 'Festival', color: '#0B6E4F' },
  { id: 'f5', month: 'OCT', day: '09', name: 'Navratri & Golu Utsavam', desc: '9-step Golu showcase, sundal & classical music', tag: 'Major', color: '#8E1F3F' },
  { id: 'f6', month: 'OCT', day: '29', name: 'Deepavali Celebration', desc: 'Diyas, homemade sweets exchange & safe lights', tag: 'Major', color: '#08543C' },
  { id: 'f7', month: 'NOV', day: '14', name: 'Karthigai Deepam', desc: 'Evening lamp lighting across Meenakshi Courtyard', tag: 'Pooja', color: '#9B6B00' },
];

interface Props {
  visible: boolean;
  onClose: () => void;
}

export const FestivalCalendarModal: React.FC<Props> = ({ visible, onClose }) => {
  const [reminded, setReminded] = useState<Record<string, boolean>>({});

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>2027 Festival Calendar</Text>
              <Text style={styles.sub}>Plan celebrations with the Meenakshi family</Text>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 440 }}>
            <View style={{ gap: 10, paddingBottom: 12 }}>
              {FESTIVALS_2027.map((fest) => {
                const isReminded = Boolean(reminded[fest.id]);
                return (
                  <View key={fest.id} style={styles.card}>
                    <View style={[styles.dateBox, { backgroundColor: fest.color }]}>
                      <Text style={styles.dateMonth}>{fest.month}</Text>
                      <Text style={styles.dateDay}>{fest.day}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.festName}>{fest.name}</Text>
                      <Text style={styles.festDesc}>{fest.desc}</Text>
                    </View>
                    <TouchableOpacity
                      style={[styles.remindBtn, isReminded && styles.remindBtnActive]}
                      onPress={() =>
                        setReminded((prev) => ({ ...prev, [fest.id]: !prev[fest.id] }))
                      }
                    >
                      <Text style={[styles.remindText, isReminded && styles.remindTextActive]}>
                        {isReminded ? 'Set ✓' : 'Remind'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                );
              })}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.52)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.canvas,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 24,
  },
  handle: {
    width: 42,
    height: 4,
    borderRadius: 99,
    backgroundColor: '#D6CBB7',
    alignSelf: 'center',
    marginBottom: 12,
  },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 10 },
  title: { fontSize: 18.5, fontWeight: '700', color: COLORS.text, fontFamily: FONTS.heading },
  sub: { fontSize: 12.5, color: COLORS.muted, fontFamily: FONTS.body, marginTop: 1 },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 99,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: { color: COLORS.text, fontWeight: '700', fontSize: 15 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.card,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
    ...SHADOWS.card,
  },
  dateBox: {
    width: 52,
    height: 54,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateMonth: { color: '#FCE7A2', fontSize: 10.5, fontWeight: '700', fontFamily: FONTS.body },
  dateDay: { color: '#FFFFFF', fontSize: 19, fontWeight: '800', fontFamily: FONTS.heading, marginTop: -2 },
  festName: { fontSize: 14.5, fontWeight: '700', color: COLORS.text, fontFamily: FONTS.heading },
  festDesc: { fontSize: 12, color: COLORS.muted, marginTop: 2, lineHeight: 16, fontFamily: FONTS.body },
  remindBtn: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: 10,
    paddingHorizontal: 11,
    minHeight: 34,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
  },
  remindBtnActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  remindText: { color: COLORS.primary, fontSize: 12, fontWeight: '700', fontFamily: FONTS.body },
  remindTextActive: { color: '#FFFFFF' },
});
