import React, { useMemo, useState } from 'react';
import {
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { formatInr, normalizeQuery } from '../../core/helpers';
import { CommunityIcon, PhoneIcon, ProfileIcon, SearchIcon } from '../../shared/components/AppIcons';
import { COLORS } from '../../shared/theme';
import {
  BuySellListing,
  CommunityEvent,
  LocalProvider,
  MobileCommunity,
} from '../../shared/types';
import { PromoAd } from '../home/homeData';
import { BUY_SELL_CATEGORIES } from './communityData';

export type CommunitySubTab = 'COMMUNITIES' | 'BUY_SELL' | 'DIRECTORY' | 'EVENTS';

interface Props {
  subTab: CommunitySubTab;
  onChangeSubTab: (tab: CommunitySubTab) => void;
  communities: MobileCommunity[];
  providers: LocalProvider[];
  listings: BuySellListing[];
  events: CommunityEvent[];
  refCampaign: PromoAd;
  showAddCommunity: boolean;
  setShowAddCommunity: (v: boolean) => void;
  commBannerMsg: string;
  commName: string;
  setCommName: (v: string) => void;
  commLocality: string;
  setCommLocality: (v: string) => void;
  commPincode: string;
  setCommPincode: (v: string) => void;
  commCity: string;
  setCommCity: (v: string) => void;
  commCategory: string;
  setCommCategory: (v: string) => void;
  commReferral: string;
  setCommReferral: (v: string) => void;
  onRegisterFreeCommunity: () => void;
  onJoinCommunityFree: (c: MobileCommunity) => void;
  onAddListing: (listing: Omit<BuySellListing, 'id' | 'createdAt'>) => void;
  onToggleEventRsvp: (eventId: string) => void;
  onOpenRewards: () => void;
  userFullName: string;
  userLocality: string;
  userPhone: string;
}

export const CommunityScreen: React.FC<Props> = ({
  subTab,
  onChangeSubTab,
  communities,
  providers,
  listings,
  events,
  refCampaign,
  showAddCommunity,
  setShowAddCommunity,
  commBannerMsg,
  commName,
  setCommName,
  commLocality,
  setCommLocality,
  commPincode,
  setCommPincode,
  commCity,
  setCommCity,
  commCategory,
  setCommCategory,
  commReferral,
  setCommReferral,
  onRegisterFreeCommunity,
  onJoinCommunityFree,
  onAddListing,
  onToggleEventRsvp,
  onOpenRewards,
  userFullName,
  userLocality,
  userPhone,
}) => {
  const [buySellSearch, setBuySellSearch] = useState('');
  const [selectedBuyCat, setSelectedBuyCat] = useState<string>('ALL');
  const [newListingOpen, setNewListingOpen] = useState(false);
  const [listingTitle, setListingTitle] = useState('');
  const [listingCategory, setListingCategory] = useState<BuySellListing['category']>('Services');
  const [listingPrice, setListingPrice] = useState('');
  const [listingLocality, setListingLocality] = useState(userLocality || 'Jayanagar');
  const [listingDesc, setListingDesc] = useState('');

  const [dirSearch, setDirSearch] = useState('');

  const filteredListings = useMemo(() => {
    const q = normalizeQuery(buySellSearch);
    return listings.filter((l) => {
      if (selectedBuyCat !== 'ALL' && l.category !== selectedBuyCat) return false;
      if (!q) return true;
      return `${l.title} ${l.category} ${l.locality} ${l.description} ${l.sellerName}`
        .toLowerCase()
        .includes(q);
    });
  }, [listings, buySellSearch, selectedBuyCat]);

  const filteredDirectory = useMemo(() => {
    const q = normalizeQuery(dirSearch);
    if (!q) return providers;
    return providers.filter((p) =>
      `${p.name} ${p.occupation} ${p.locality} ${p.city} ${p.pincode} ${p.keywords.join(' ')}`
        .toLowerCase()
        .includes(q),
    );
  }, [providers, dirSearch]);

  return (
    <View>
      <View style={styles.commHeaderRow}>
        <Text style={styles.pageHeader}>Communities</Text>
        {subTab === 'COMMUNITIES' ? (
          <TouchableOpacity
            style={styles.navyHeaderPill}
            onPress={() => setShowAddCommunity(!showAddCommunity)}
          >
            <Text style={styles.navyHeaderPillText}>
              {showAddCommunity ? 'Close' : '+ Register'}
            </Text>
          </TouchableOpacity>
        ) : subTab === 'BUY_SELL' ? (
          <TouchableOpacity
            style={styles.goldHeaderPill}
            onPress={() => setNewListingOpen(true)}
          >
            <Text style={styles.goldHeaderPillText}>+ New Listing</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Feature Sub-navigation */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.subTabRow}
      >
        {(
          [
            { key: 'COMMUNITIES', label: 'Communities' },
            { key: 'BUY_SELL', label: 'Buy & Sell' },
            { key: 'DIRECTORY', label: 'Local Directory' },
            { key: 'EVENTS', label: 'Events' },
          ] as Array<{ key: CommunitySubTab; label: string }>
        ).map((tab) => {
          const active = subTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[styles.subTabPill, active && styles.subTabPillActive]}
              onPress={() => onChangeSubTab(tab.key)}
            >
              <Text style={[styles.subTabText, active && styles.subTabTextActive]}>{tab.label}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* SUB-TAB 1: COMMUNITIES */}
      {subTab === 'COMMUNITIES' && (
        <View>
          <Text style={styles.commSubtitle}>
            Free to join or register a local community. Earn bonus points for every action.
          </Text>

          {commBannerMsg ? <Text style={styles.successMsg}>{commBannerMsg}</Text> : null}

          {showAddCommunity && (
            <View style={styles.whiteCard}>
              <View style={styles.freeTagRow}>
                <Text style={styles.cardHeading}>Register Community (Free ₹0)</Text>
                <View style={styles.freeBadge}>
                  <Text style={styles.freeBadgeText}>+100 PTS</Text>
                </View>
              </View>

              <Text style={styles.label}>Community name *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Indiranagar Merchants Association"
                placeholderTextColor={COLORS.muted}
                value={commName}
                onChangeText={setCommName}
              />

              <View style={styles.row2}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Locality / Area *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Indiranagar"
                    placeholderTextColor={COLORS.muted}
                    value={commLocality}
                    onChangeText={setCommLocality}
                  />
                </View>
                <View style={{ width: 110 }}>
                  <Text style={styles.label}>Pincode</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="560038"
                    placeholderTextColor={COLORS.muted}
                    keyboardType="number-pad"
                    value={commPincode}
                    onChangeText={setCommPincode}
                  />
                </View>
              </View>

              <View style={styles.row2}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>City</Text>
                  <TextInput style={styles.input} value={commCity} onChangeText={setCommCity} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Category</Text>
                  <TextInput style={styles.input} value={commCategory} onChangeText={setCommCategory} />
                </View>
              </View>

              <Text style={styles.label}>Referral code (optional · +150 you / +250 referrer)</Text>
              <TextInput
                style={styles.input}
                placeholder="UC-PRIYA-101"
                placeholderTextColor={COLORS.muted}
                value={commReferral}
                onChangeText={setCommReferral}
                autoCapitalize="characters"
              />

              <TouchableOpacity style={styles.primaryBtn} onPress={onRegisterFreeCommunity}>
                <Text style={styles.primaryBtnText}>Save Community Free (₹0)</Text>
              </TouchableOpacity>
            </View>
          )}

          <Text style={styles.sectionTitle}>Near you ({communities.length})</Text>
          {communities.map((c) => (
            <View key={c.id} style={styles.commCard}>
              <View style={styles.commCircleIcon}>
                <CommunityIcon size={22} active />
              </View>
              <View style={{ flex: 1, paddingRight: 10 }}>
                <Text style={styles.commTitle}>{c.name}</Text>
                <Text style={styles.commMeta}>
                  {c.locality}{c.city ? `, ${c.city}` : ''} · {c.membersCount.toLocaleString('en-IN')}{' '}
                  {c.membersCount === 1 ? 'member' : 'members'}
                </Text>
              </View>
              <TouchableOpacity
                style={[styles.commActionPill, c.joined && styles.commJoinedPill]}
                onPress={() => onJoinCommunityFree(c)}
              >
                <Text style={[styles.commActionText, c.joined && styles.commJoinedText]}>
                  {c.joined ? 'Joined' : 'Join +50'}
                </Text>
              </TouchableOpacity>
            </View>
          ))}

          <TouchableOpacity style={styles.referralBanner} activeOpacity={0.92} onPress={onOpenRewards}>
            <View style={styles.amberBadge}>
              <Text style={styles.amberBadgeText}>{refCampaign.tag}</Text>
            </View>
            <Text style={styles.referralTitle}>{refCampaign.title}</Text>
            <Text style={styles.partnerSub}>{refCampaign.subtitle}</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* SUB-TAB 2: BUY & SELL */}
      {subTab === 'BUY_SELL' && (
        <View>
          <Text style={styles.commSubtitle}>
            Buy, sell or offer local services within your trusted community network.
          </Text>

          <View style={styles.searchBox}>
            <SearchIcon size={17} color={COLORS.muted} />
            <TextInput
              style={styles.searchInput}
              placeholder="What are you looking for?"
              placeholderTextColor={COLORS.muted}
              value={buySellSearch}
              onChangeText={setBuySellSearch}
            />
          </View>

          <View style={styles.catGrid}>
            {BUY_SELL_CATEGORIES.map((cat) => {
              const active = selectedBuyCat === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  style={[styles.catTile, active && styles.catTileActive]}
                  onPress={() => setSelectedBuyCat(active ? 'ALL' : cat)}
                >
                  <Text style={[styles.catTileText, active && styles.catTileTextActive]} numberOfLines={1}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.sectionTitle}>
            {selectedBuyCat === 'ALL' ? 'Recent Listings' : selectedBuyCat} ({filteredListings.length})
          </Text>

          {filteredListings.map((item) => (
            <View key={item.id} style={styles.whiteCard}>
              <View style={styles.freeTagRow}>
                <View style={item.price === 0 ? styles.freePriceBadge : styles.paidPriceBadge}>
                  <Text style={item.price === 0 ? styles.freePriceText : styles.paidPriceText}>
                    {item.price === 0 ? 'FREE' : formatInr(item.price)}
                  </Text>
                </View>
                <Text style={styles.commMeta}>{item.category} · {item.createdAt}</Text>
              </View>
              <Text style={styles.commTitle}>{item.title}</Text>
              <Text style={styles.commMeta}>📍 {item.locality} · Seller: {item.sellerName}</Text>
              <Text style={[styles.commMeta, { marginTop: 6 }]}>{item.description}</Text>
              <TouchableOpacity
                style={styles.contactSellerBtn}
                onPress={() => Linking.openURL(`tel:${item.sellerContact.replace(/[^0-9+]/g, '')}`).catch(() => {})}
              >
                <PhoneIcon size={14} color={COLORS.primary} />
                <Text style={styles.contactSellerText}>Contact {item.sellerContact}</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}

      {/* SUB-TAB 3: LOCAL DIRECTORY */}
      {subTab === 'DIRECTORY' && (
        <View>
          <Text style={styles.commSubtitle}>
            Discover verified professionals, shops & members by locality or skill.
          </Text>
          <View style={styles.searchBox}>
            <SearchIcon size={17} color={COLORS.muted} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search carpenter, doctor, garage, gold, locality..."
              placeholderTextColor={COLORS.muted}
              value={dirSearch}
              onChangeText={setDirSearch}
            />
          </View>

          {filteredDirectory.map((d) => (
            <View key={d.id} style={styles.commCard}>
              <View style={styles.commCircleIcon}>
                <ProfileIcon size={20} active />
              </View>
              <View style={{ flex: 1, paddingRight: 8 }}>
                <Text style={styles.commTitle}>{d.name}</Text>
                <Text style={styles.dirOcc}>{d.occupation}</Text>
                <Text style={styles.commMeta}>📍 {d.locality}, {d.city} {d.pincode}</Text>
              </View>
              <TouchableOpacity
                style={styles.commActionPill}
                onPress={() => Linking.openURL(`tel:${d.phone.replace(/[^0-9+]/g, '')}`).catch(() => {})}
              >
                <Text style={styles.commActionText}>Call</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}

      {/* SUB-TAB 4: EVENTS */}
      {subTab === 'EVENTS' && (
        <View>
          <Text style={styles.commSubtitle}>
            Upcoming community meets, health camps & local workshops.
          </Text>
          {events.map((ev) => (
            <View key={ev.id} style={styles.whiteCard}>
              <View style={styles.freeTagRow}>
                <View style={styles.freeBadge}>
                  <Text style={styles.freeBadgeText}>{ev.dateLabel}</Text>
                </View>
                <Text style={styles.commMeta}>{ev.rsvpCount} going</Text>
              </View>
              <Text style={styles.cardHeading}>{ev.title}</Text>
              <Text style={styles.commMeta}>📍 {ev.locality} · {ev.communityName}</Text>
              <TouchableOpacity
                style={[styles.rsvpBtn, ev.rsvped && styles.rsvpBtnActive]}
                onPress={() => onToggleEventRsvp(ev.id)}
              >
                <Text style={[styles.rsvpBtnText, ev.rsvped && styles.rsvpBtnTextActive]}>
                  {ev.rsvped ? '✓ RSVP Confirmed' : 'RSVP to Attend'}
                </Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}

      {/* New Buy & Sell Listing Modal */}
      <Modal visible={newListingOpen} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.freeTagRow}>
              <Text style={styles.cardHeading}>Post Buy & Sell / Service</Text>
              <TouchableOpacity onPress={() => setNewListingOpen(false)}>
                <Text style={{ fontWeight: '800', fontSize: 16 }}>✕</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.label}>Title *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Wooden Study Table or Carpentry Service"
              value={listingTitle}
              onChangeText={setListingTitle}
            />
            <Text style={styles.label}>Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                {BUY_SELL_CATEGORIES.map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    style={[styles.catChipMini, listingCategory === cat && styles.catChipMiniActive]}
                    onPress={() => setListingCategory(cat)}
                  >
                    <Text style={{ fontSize: 12, fontWeight: '700', color: listingCategory === cat ? '#FFFFFF' : COLORS.text }}>
                      {cat}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
            <View style={styles.row2}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Price (₹, 0 = FREE)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="0"
                  keyboardType="numeric"
                  value={listingPrice}
                  onChangeText={setListingPrice}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Locality *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Jayanagar"
                  value={listingLocality}
                  onChangeText={setListingLocality}
                />
              </View>
            </View>
            <Text style={styles.label}>Description</Text>
            <TextInput
              style={styles.input}
              placeholder="Details, condition or service hours"
              value={listingDesc}
              onChangeText={setListingDesc}
            />
            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={() => {
                if (!listingTitle.trim()) return;
                onAddListing({
                  title: listingTitle.trim(),
                  category: listingCategory,
                  price: Number(listingPrice) || 0,
                  locality: listingLocality.trim() || 'Jayanagar',
                  sellerName: userFullName || 'Community Member',
                  sellerContact: userPhone || '+91 98765 43210',
                  description: listingDesc.trim() || 'Listed in Meenakshi Community network.',
                });
                setListingTitle('');
                setListingPrice('');
                setListingDesc('');
                setNewListingOpen(false);
              }}
            >
              <Text style={styles.primaryBtnText}>Publish Listing</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  pageHeader: { fontSize: 27, fontWeight: '800', color: COLORS.text, marginBottom: 8, letterSpacing: -0.3 },
  commHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  navyHeaderPill: { backgroundColor: COLORS.navy, paddingHorizontal: 16, paddingVertical: 9, borderRadius: 99 },
  navyHeaderPillText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13.5 },
  goldHeaderPill: { backgroundColor: COLORS.gold, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 99 },
  goldHeaderPillText: { color: COLORS.text, fontWeight: '800', fontSize: 13 },

  subTabRow: { gap: 8, paddingVertical: 6, marginBottom: 8 },
  subTabPill: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  subTabPillActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  subTabText: { fontSize: 13, fontWeight: '700', color: COLORS.muted },
  subTabTextActive: { color: '#FFFFFF' },

  commSubtitle: { fontSize: 14, color: COLORS.muted, marginBottom: 10, lineHeight: 20 },
  sectionTitle: { fontSize: 18.5, fontWeight: '800', color: COLORS.text, marginTop: 12, marginBottom: 10 },
  commCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 10,
    shadowColor: COLORS.navy,
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  commCircleIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  commTitle: { fontSize: 15, fontWeight: '800', color: COLORS.text, lineHeight: 20 },
  dirOcc: { fontSize: 12.5, fontWeight: '700', color: COLORS.primaryDark, marginTop: 2 },
  commMeta: { fontSize: 12.5, color: COLORS.muted, marginTop: 3, lineHeight: 17 },
  commActionPill: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 99,
  },
  commActionText: { color: COLORS.navy, fontWeight: '700', fontSize: 13 },
  commJoinedPill: { backgroundColor: COLORS.successBg },
  commJoinedText: { color: COLORS.success },
  referralBanner: {
    backgroundColor: COLORS.navy,
    borderRadius: 22,
    padding: 18,
    marginTop: 6,
    marginBottom: 6,
  },
  amberBadge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.amberBg,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  amberBadgeText: { color: COLORS.amberText, fontSize: 12, fontWeight: '800' },
  referralTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '800', lineHeight: 23, marginTop: 10 },
  partnerSub: { color: 'rgba(226,232,240,0.86)', fontSize: 12.5, lineHeight: 18, marginTop: 5 },

  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 4,
    marginBottom: 12,
  },
  searchInput: { flex: 1, fontSize: 14, color: COLORS.text, paddingVertical: 10 },
  catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 6 },
  catTile: {
    width: '23%',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingVertical: 11,
    paddingHorizontal: 4,
    alignItems: 'center',
  },
  catTileActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  catTileText: { fontSize: 11.5, fontWeight: '700', color: COLORS.text },
  catTileTextActive: { color: '#FFFFFF' },

  freePriceBadge: { backgroundColor: COLORS.gold, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  freePriceText: { color: COLORS.text, fontWeight: '900', fontSize: 11.5 },
  paidPriceBadge: { backgroundColor: COLORS.primaryLight, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  paidPriceText: { color: COLORS.navy, fontWeight: '900', fontSize: 12.5 },
  contactSellerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 12,
    paddingVertical: 10,
    marginTop: 10,
  },
  contactSellerText: { color: COLORS.primary, fontWeight: '800', fontSize: 13 },

  rsvpBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 11,
    alignItems: 'center',
    marginTop: 12,
  },
  rsvpBtnActive: { backgroundColor: COLORS.successBg },
  rsvpBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 13.5 },
  rsvpBtnTextActive: { color: COLORS.success },

  whiteCard: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12,
    marginTop: 6,
    shadowColor: COLORS.navy,
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  freeTagRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  cardHeading: { fontSize: 17, fontWeight: '800', color: COLORS.text, marginBottom: 4 },
  freeBadge: { backgroundColor: COLORS.successBg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  freeBadgeText: { color: COLORS.success, fontSize: 11, fontWeight: '800' },
  label: { fontSize: 12.5, fontWeight: '600', color: COLORS.muted, marginBottom: 5, marginTop: 4 },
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
  row2: { flexDirection: 'row', gap: 10 },
  primaryBtn: { backgroundColor: COLORS.navy, borderRadius: 14, paddingVertical: 14, alignItems: 'center', marginTop: 6 },
  primaryBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 15 },
  successMsg: {
    backgroundColor: COLORS.successBg,
    color: COLORS.success,
    fontWeight: '700',
    fontSize: 12.5,
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
  },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.55)', justifyContent: 'flex-end' },
  modalSheet: { backgroundColor: COLORS.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20 },
  catChipMini: {
    backgroundColor: COLORS.inputBg,
    borderRadius: 99,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  catChipMiniActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
});
