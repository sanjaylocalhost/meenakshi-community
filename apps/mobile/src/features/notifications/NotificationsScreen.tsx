import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, FONTS, RADIUS, SHADOWS } from '../../shared/theme';

interface NotificationItem {
  id: string;
  category: 'EVENT' | 'WISH' | 'PAYMENT' | 'COMMUNITY';
  title: string;
  body: string;
  time: string;
  unread: boolean;
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n1',
    category: 'EVENT',
    title: 'Pongal & Kolam Utsavam',
    body: '25 community members are attending on 14 Jan at Meenakshi Courtyard.',
    time: '15m ago',
    unread: true,
  },
  {
    id: 'n2',
    category: 'WISH',
    title: "Today's Birthday & Anniversary",
    body: 'Send warm wishes to Lakshmi Sundaram and Suresh & Kavitha.',
    time: '2h ago',
    unread: true,
  },
  {
    id: 'n3',
    category: 'COMMUNITY',
    title: 'Free Senior Health Camp',
    body: 'Eye & sugar checkup on 05 Jan, 8:30 AM at Community Hall.',
    time: 'Yesterday',
    unread: true,
  },
  {
    id: 'n4',
    category: 'PAYMENT',
    title: 'Welcome Bonus Credited',
    body: '200 bonus points added to your Meenakshi Community account.',
    time: '2 days ago',
    unread: false,
  },
];

const BADGE_STYLE: Record<
  NotificationItem['category'],
  { label: string; bg: string; fg: string; border: string }
> = {
  EVENT: { label: 'Event', bg: COLORS.maroonBg, fg: COLORS.maroon, border: COLORS.maroon },
  WISH: { label: 'Wishes', bg: COLORS.amberBg, fg: COLORS.amberText, border: COLORS.gold },
  COMMUNITY: { label: 'Community', bg: COLORS.primaryLight, fg: COLORS.primary, border: COLORS.primary },
  PAYMENT: { label: 'Rewards', bg: COLORS.successBg, fg: COLORS.primaryDark, border: COLORS.primary },
};

export const NotificationsScreen: React.FC = () => {
  const [items, setItems] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const unreadCount = items.filter((i) => i.unread).length;

  const markAllRead = () => {
    setItems((prev) => prev.map((i) => ({ ...i, unread: false })));
  };

  const toggleRead = (id: string) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, unread: false } : i)));
  };

  return (
    <View>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>Notifications</Text>
          <Text style={styles.subtitle}>
            {unreadCount > 0 ? `${unreadCount} unread updates` : 'You are all caught up'}
          </Text>
        </View>
        {unreadCount > 0 && (
          <TouchableOpacity style={styles.markBtn} onPress={markAllRead}>
            <Text style={styles.markBtnText}>Mark all read</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={{ gap: 10 }}>
        {items.map((item) => {
          const badge = BADGE_STYLE[item.category];
          return (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.85}
              onPress={() => toggleRead(item.id)}
              style={[
                styles.card,
                { borderLeftColor: badge.border },
                item.unread && styles.cardUnread,
              ]}
            >
              <View style={styles.cardTop}>
                <View style={[styles.badge, { backgroundColor: badge.bg }]}>
                  <Text style={[styles.badgeText, { color: badge.fg }]}>{badge.label}</Text>
                </View>
                <View style={styles.timeRow}>
                  {item.unread && <View style={styles.unreadDot} />}
                  <Text style={styles.timeText}>{item.time}</Text>
                </View>
              </View>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardBody}>{item.body}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.text,
    fontFamily: FONTS.heading,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.muted,
    fontFamily: FONTS.body,
    marginTop: 2,
  },
  markBtn: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 14,
    minHeight: 38,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
  },
  markBtnText: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '700',
    fontFamily: FONTS.body,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.card,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderLeftWidth: 4,
    ...SHADOWS.card,
  },
  cardUnread: {
    backgroundColor: '#FFFDF7',
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: RADIUS.badge,
  },
  badgeText: {
    fontSize: 11.5,
    fontWeight: '700',
    fontFamily: FONTS.body,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 99,
    backgroundColor: COLORS.maroon,
  },
  timeText: {
    fontSize: 12,
    color: COLORS.muted,
    fontFamily: FONTS.body,
  },
  cardTitle: {
    fontSize: 15.5,
    fontWeight: '700',
    color: COLORS.text,
    fontFamily: FONTS.heading,
  },
  cardBody: {
    fontSize: 13.5,
    color: COLORS.muted,
    fontFamily: FONTS.body,
    lineHeight: 19,
    marginTop: 3,
  },
});
