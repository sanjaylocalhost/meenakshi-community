import React, { useMemo, useState } from 'react';
import {
  Image,
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Location from 'expo-location';
import { LocationPinIcon, PhoneIcon } from '../../shared/components/AppIcons';
import { COLORS, FONTS, RADIUS, SHADOWS } from '../../shared/theme';
import { LocalProvider } from '../../shared/types';

interface NearbyMemberPin {
  id: string;
  name: string;
  shortLabel: string;
  role: string;
  category: string;
  locality: string;
  phone: string;
  lat: number;
  lng: number;
  color: string;
}

const NEARBY_PINS: NearbyMemberPin[] = [
  { id: 'np1', name: 'Ramesh Vishwakarma', shortLabel: 'Ramesh (Carpenter)', role: 'Carpenter & Woodwork', category: 'Carpenter', locality: 'Jayanagar', phone: '+919845011223', lat: 12.9299, lng: 77.5838, color: '#0B6E4F' },
  { id: 'np2', name: 'Dr. Meera Shetty', shortLabel: 'Dr. Meera Clinic', role: 'Doctor & Physician', category: 'Doctor', locality: 'Indiranagar', phone: '+919845144556', lat: 12.9719, lng: 77.6412, color: '#8E1F3F' },
  { id: 'np3', name: 'Shree Power Battery', shortLabel: 'Battery Hub', role: 'Car & Inverter Battery', category: 'Battery', locality: 'Jayanagar', phone: '+919845033112', lat: 12.9255, lng: 77.5892, color: '#08543C' },
  { id: 'np4', name: 'Swarna Gold Shop', shortLabel: 'Swarna Gold', role: '916 Gold Jewellers', category: 'Gold Shop', locality: 'Jayanagar', phone: '+919980033445', lat: 12.9312, lng: 77.5801, color: '#9B6B00' },
  { id: 'np5', name: 'Sri Sai Garage', shortLabel: 'Sri Sai Garage', role: 'Auto & Bike Garage', category: 'Garage', locality: 'Chickpet', phone: '+919900177889', lat: 12.9685, lng: 77.5762, color: '#1F2933' },
  { id: 'np6', name: 'Karthik IT Solutions', shortLabel: 'Karthik IT', role: 'Laptop, CCTV & WiFi', category: 'IT Solutions', locality: 'Indiranagar', phone: '+919900244881', lat: 12.9784, lng: 77.6408, color: '#0B6E4F' },
];

const MAP_FILTER_CATEGORIES = [
  'All',
  'Carpenter',
  'Doctor',
  'Battery',
  'Gold Shop',
  'Garage',
  'IT Solutions',
  'Hotels',
];

const MAP_H = 380;
const TILE_SIZE = 256;

function latLngToWorldPx(lat: number, lng: number, zoom: number) {
  const scale = TILE_SIZE * Math.pow(2, zoom);
  const x = ((lng + 180) / 360) * scale;
  const sinLat = Math.sin((lat * Math.PI) / 180);
  const y = (0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI)) * scale;
  return { x, y };
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): string {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const km = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return `${km.toFixed(1)} km`;
}

interface Props {
  visible: boolean;
  selectedLocality: string;
  providers: LocalProvider[];
  onClose: () => void;
  onSelectLocality: (loc: string) => void;
  onFeedback: (msg: string) => void;
}

export const NearbyMapModal: React.FC<Props> = ({
  visible,
  selectedLocality,
  onClose,
  onSelectLocality,
  onFeedback,
}) => {
  const [center, setCenter] = useState({ lat: 12.9507, lng: 77.5946 }); // Bengaluru default
  const [mapWidth, setMapWidth] = useState(340);
  const [zoom, setZoom] = useState(12);
  const [locationEnabled, setLocationEnabled] = useState(false);
  const [locLoading, setLocLoading] = useState(false);
  const [locStatus, setLocStatus] = useState('');
  const [resolvedAddress, setResolvedAddress] = useState('');
  const [customLoc, setCustomLoc] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [activePinId, setActivePinId] = useState<string>(NEARBY_PINS[0].id);

  // Real OpenStreetMap tile grid around center using ACTUAL measured viewport width
  const centerWorld = latLngToWorldPx(center.lat, center.lng, zoom);
  const topLeftX = centerWorld.x - mapWidth / 2;
  const topLeftY = centerWorld.y - MAP_H / 2;
  const minTileX = Math.floor(topLeftX / TILE_SIZE);
  const maxTileX = Math.floor((topLeftX + mapWidth) / TILE_SIZE);
  const minTileY = Math.floor(topLeftY / TILE_SIZE);
  const maxTileY = Math.floor((topLeftY + MAP_H) / TILE_SIZE);
  const maxIdx = Math.pow(2, zoom) - 1;

  const tiles: Array<{ key: string; url: string; left: number; top: number }> = [];
  for (let tx = minTileX; tx <= maxTileX; tx += 1) {
    for (let ty = minTileY; ty <= maxTileY; ty += 1) {
      if (ty < 0 || ty > maxIdx) continue;
      const wrappedX = ((tx % (maxIdx + 1)) + (maxIdx + 1)) % (maxIdx + 1);
      tiles.push({
        key: `${zoom}-${tx}-${ty}`,
        url: `https://tile.openstreetmap.org/${zoom}/${wrappedX}/${ty}.png`,
        left: tx * TILE_SIZE - topLeftX,
        top: ty * TILE_SIZE - topLeftY,
      });
    }
  }

  const projectPin = (lat: number, lng: number) => {
    const p = latLngToWorldPx(lat, lng, zoom);
    return {
      left: p.x - topLeftX,
      top: p.y - topLeftY,
    };
  };

  const visiblePins = useMemo(() => {
    return NEARBY_PINS.filter((pin) => {
      const catOk = categoryFilter === 'All' || pin.category === categoryFilter;
      return catOk;
    }).map((pin) => ({
      ...pin,
      distance: haversineKm(center.lat, center.lng, pin.lat, pin.lng),
      screenPos: projectPin(pin.lat, pin.lng),
    }));
  }, [categoryFilter, center.lat, center.lng, zoom, mapWidth]);

  const activePin = useMemo(() => {
    return visiblePins.find((p) => p.id === activePinId) || visiblePins[0] || null;
  }, [visiblePins, activePinId]);

  const reverseGeocodeOsm = async (lat: number, lng: number) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=16&addressdetails=1`,
        { headers: { Accept: 'application/json' } },
      );
      const data = await res.json();
      const addr = data?.address || {};
      const label =
        addr.suburb ||
        addr.neighbourhood ||
        addr.city_district ||
        addr.town ||
        addr.city ||
        data?.display_name?.split(',').slice(0, 2).join(', ') ||
        `${lat.toFixed(3)}, ${lng.toFixed(3)}`;
      setResolvedAddress(data?.display_name || label);
      setLocStatus(`Exact location: ${label}`);
      onSelectLocality(label);
      onFeedback(`OpenStreetMap location set to ${label}`);
    } catch {
      setLocStatus(`Pinned at ${lat.toFixed(4)}, ${lng.toFixed(4)}`);
      onFeedback(`Location pinned at ${lat.toFixed(3)}, ${lng.toFixed(3)}`);
    }
  };

  const handleUseCurrentLocation = async () => {
    setLocLoading(true);
    setLocStatus('');
    try {
      // Uses native expo-location on Android/iOS (and seamlessly wraps browser GPS on web!)
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocStatus('Location permission denied. Please allow location in phone Settings.');
        setLocLoading(false);
        return;
      }

      let pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      }).catch(async () => Location.getLastKnownPositionAsync());

      if (!pos) {
        setLocStatus('Turn on GPS / Location Services on your phone and tap Refresh.');
        setLocLoading(false);
        return;
      }

      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;
      setCenter({ lat, lng });
      setZoom(16);
      setLocationEnabled(true);
      await reverseGeocodeOsm(lat, lng);
    } catch {
      setLocStatus('Could not fetch GPS. Make sure phone Location is ON, or search above.');
    }
    setLocLoading(false);
  };

  const handleSearchOsm = async () => {
    const q = customLoc.trim();
    if (!q) return;
    setLocLoading(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=1`,
        { headers: { Accept: 'application/json' } },
      );
      const list = await res.json();
      if (Array.isArray(list) && list.length > 0) {
        const hit = list[0];
        const lat = Number(hit.lat);
        const lng = Number(hit.lon);
        setCenter({ lat, lng });
        setZoom(13);
        setLocationEnabled(true);
        setResolvedAddress(hit.display_name || q);
        onSelectLocality(q);
        setCustomLoc('');
      } else {
        onFeedback(`No OpenStreetMap location found for "${q}".`);
      }
    } catch {
      onSelectLocality(q);
      setCustomLoc('');
    }
    setLocLoading(false);
  };

  const openExternalOsm = (pin?: { lat: number; lng: number } | null) => {
    const lat = pin ? pin.lat : center.lat;
    const lng = pin ? pin.lng : center.lng;
    Linking.openURL(`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=15/${lat}/${lng}`).catch(() => {});
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.handleBar} />

          <View style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>Nearby Community Map</Text>
              <Text style={styles.subtitle} numberOfLines={1}>
                {resolvedAddress || 'Powered by OpenStreetMap · Free live location'}
              </Text>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 620 }}>
            {/* Enable Live GPS + Reverse Geocode */}
            <View style={styles.enableRow}>
              <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={styles.gpsCircle}>
                  <LocationPinIcon size={18} color={locationEnabled ? COLORS.primary : COLORS.maroon} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.enableTitle}>
                    {locLoading ? 'Fetching exact location...' : locationEnabled ? 'Exact location active' : 'Enable my location'}
                  </Text>
                  <Text style={styles.enableSub} numberOfLines={1}>
                    {selectedLocality === 'All Localities' ? 'Uses GPS + OpenStreetMap' : selectedLocality}
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                style={[styles.enableBtn, locationEnabled && styles.enableBtnOn]}
                onPress={handleUseCurrentLocation}
                disabled={locLoading}
              >
                <Text style={styles.enableBtnText}>
                  {locLoading ? '...' : locationEnabled ? 'Refresh' : 'Enable'}
                </Text>
              </TouchableOpacity>
            </View>

            {locStatus ? (
              <Text style={styles.locStatusText}>{locStatus}</Text>
            ) : null}

            {/* Search area / city / pincode via OpenStreetMap Nominatim */}
            <View style={styles.searchRow}>
              <TextInput
                style={styles.searchInput}
                placeholder="Search area, city or pincode"
                placeholderTextColor={COLORS.muted}
                value={customLoc}
                onChangeText={setCustomLoc}
                onSubmitEditing={handleSearchOsm}
              />
              <TouchableOpacity style={styles.applyBtn} onPress={handleSearchOsm}>
                <Text style={styles.applyText}>{locLoading ? '...' : 'Go'}</Text>
              </TouchableOpacity>
            </View>

            {/* Category Filter Chips */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 7, paddingBottom: 10 }}
            >
              {MAP_FILTER_CATEGORIES.map((cat) => {
                const active = cat === categoryFilter;
                return (
                  <TouchableOpacity
                    key={cat}
                    style={[styles.catChip, active && styles.catChipActive]}
                    onPress={() => setCategoryFilter(cat)}
                  >
                    <Text style={[styles.catChipText, active && styles.catChipTextActive]}>
                      {cat}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* REAL OpenStreetMap Tile Viewport */}
            <View
              style={styles.mapCard}
              onLayout={(e) => {
                const w = Math.round(e.nativeEvent.layout.width);
                if (w > 0 && w !== mapWidth) setMapWidth(w);
              }}
            >
              {tiles.map((t) => (
                <Image
                  key={t.key}
                  source={{ uri: t.url }}
                  style={{
                    position: 'absolute',
                    left: t.left,
                    top: t.top,
                    width: TILE_SIZE,
                    height: TILE_SIZE,
                  }}
                />
              ))}

              {/* Center Live User Location Blue Dot */}
              {locationEnabled && (
                <View
                  pointerEvents="none"
                  style={[
                    styles.userCenterDotWrap,
                    { left: mapWidth / 2 - 26, top: MAP_H / 2 - 20 },
                  ]}
                >
                  <View style={styles.userCenterHalo} />
                  <View style={styles.userCenterDot} />
                  <View style={styles.youLabelPill}>
                    <Text style={styles.youLabelText}>You</Text>
                  </View>
                </View>
              )}

              {/* Real Projected Community Member Pins */}
              {visiblePins.map((pin) => {
                const { left, top } = pin.screenPos;
                if (left < -40 || left > mapWidth + 40 || top < -30 || top > MAP_H + 30) {
                  return null;
                }
                const isSelected = activePin?.id === pin.id;
                return (
                  <TouchableOpacity
                    key={pin.id}
                    onPress={() => setActivePinId(pin.id)}
                    style={[
                      styles.namedPinWrap,
                      { left, top, zIndex: isSelected ? 20 : 5 },
                    ]}
                  >
                    <View
                      style={[
                        styles.pinDot,
                        {
                          backgroundColor: pin.color,
                          borderColor: isSelected ? COLORS.gold : '#FFFFFF',
                        },
                      ]}
                    >
                      <Text style={styles.pinIconText}>{pin.name.slice(0, 1)}</Text>
                    </View>
                    <View style={[styles.pinLabelPill, isSelected && styles.pinLabelPillActive]}>
                      <Text
                        style={[styles.pinLabelText, isSelected && styles.pinLabelTextActive]}
                        numberOfLines={1}
                      >
                        {pin.shortLabel}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}

              {/* Zoom + / - controls */}
              <View style={styles.zoomControls}>
                <TouchableOpacity
                  style={styles.zoomBtn}
                  onPress={() => setZoom((z) => Math.min(17, z + 1))}
                >
                  <Text style={styles.zoomText}>+</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.zoomBtn}
                  onPress={() => setZoom((z) => Math.max(10, z - 1))}
                >
                  <Text style={styles.zoomText}>−</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.openOsmPill}
                onPress={() => openExternalOsm(activePin)}
              >
                <Text style={styles.openOsmText}>© OpenStreetMap ↗</Text>
              </TouchableOpacity>
            </View>

            {/* Selected Member Card OR Empty State */}
            {visiblePins.length === 0 ? (
              <View style={styles.emptyBox}>
                <Text style={styles.emptyTitle}>No nearby results found</Text>
                <Text style={styles.emptySub}>
                  No Meenakshi Community member is registered under "{categoryFilter}" yet.
                </Text>
                <TouchableOpacity
                  style={styles.resetFilterBtn}
                  onPress={() => setCategoryFilter('All')}
                >
                  <Text style={styles.resetFilterText}>Show All Nearby Members</Text>
                </TouchableOpacity>
              </View>
            ) : activePin ? (
              <View style={styles.selectedMemberCard}>
                <View style={[styles.memberAvatar, { backgroundColor: activePin.color }]}>
                  <Text style={styles.memberAvatarText}>{activePin.name.slice(0, 1)}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.memberName}>{activePin.name}</Text>
                  <Text style={styles.memberMeta}>
                    {activePin.role} · {activePin.locality} · {activePin.distance}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.callBtn}
                  onPress={() => Linking.openURL(`tel:${activePin.phone}`).catch(() => {})}
                >
                  <PhoneIcon size={15} color={COLORS.primary} />
                  <Text style={styles.callBtnText}>Call</Text>
                </TouchableOpacity>
              </View>
            ) : null}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.52)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: COLORS.canvas,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 24,
  },
  handleBar: { width: 42, height: 4, borderRadius: 99, backgroundColor: '#C9D8D2', alignSelf: 'center', marginBottom: 12 },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10, gap: 10 },
  title: { fontSize: 18, fontWeight: '700', color: COLORS.text, fontFamily: FONTS.heading },
  subtitle: { fontSize: 12, color: COLORS.muted, fontFamily: FONTS.body, marginTop: 1 },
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
  enableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.card,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 10,
    gap: 8,
  },
  gpsCircle: { width: 36, height: 36, borderRadius: 99, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center' },
  enableTitle: { fontSize: 13.5, fontWeight: '700', color: COLORS.text, fontFamily: FONTS.heading },
  enableSub: { fontSize: 11.5, color: COLORS.muted, fontFamily: FONTS.body },
  enableBtn: { backgroundColor: COLORS.maroon, borderRadius: 10, paddingHorizontal: 14, minHeight: 36, justifyContent: 'center' },
  enableBtnOn: { backgroundColor: COLORS.primary },
  enableBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 12.5, fontFamily: FONTS.body },
  catChip: { backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border, borderRadius: 99, paddingHorizontal: 12, minHeight: 33, justifyContent: 'center' },
  catChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  catChipText: { fontSize: 12, fontWeight: '600', color: COLORS.text, fontFamily: FONTS.body },
  catChipTextActive: { color: '#FFFFFF' },
  mapCard: {
    width: '100%',
    height: MAP_H,
    borderRadius: RADIUS.card,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    backgroundColor: '#E8ECEA',
    position: 'relative',
    marginBottom: 12,
  },
  userCenterDotWrap: {
    position: 'absolute',
    width: 52,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 30,
  },
  youLabelPill: {
    position: 'absolute',
    top: 32,
    backgroundColor: '#1D7AE8',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  youLabelText: { color: '#FFFFFF', fontSize: 10, fontWeight: '800', fontFamily: FONTS.body },
  locStatusText: {
    backgroundColor: COLORS.primaryLight,
    color: COLORS.primaryDark,
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    marginBottom: 8,
    fontFamily: FONTS.body,
  },
  userCenterHalo: {
    position: 'absolute',
    width: 36,
    height: 36,
    borderRadius: 99,
    backgroundColor: 'rgba(29,122,232,0.22)',
  },
  userCenterDot: {
    width: 14,
    height: 14,
    borderRadius: 99,
    backgroundColor: '#1D7AE8',
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
  },
  namedPinWrap: { position: 'absolute', flexDirection: 'row', alignItems: 'center', marginLeft: -12, marginTop: -12, gap: 4 },
  pinDot: { width: 25, height: 25, borderRadius: 99, borderWidth: 2, alignItems: 'center', justifyContent: 'center', ...SHADOWS.soft },
  pinIconText: { color: '#FFFFFF', fontSize: 11, fontWeight: '800', fontFamily: FONTS.heading },
  pinLabelPill: { backgroundColor: 'rgba(255,255,255,0.95)', borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2, borderWidth: 1, borderColor: '#D5E0DB', maxWidth: 110 },
  pinLabelPillActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  pinLabelText: { color: COLORS.text, fontSize: 10, fontWeight: '700', fontFamily: FONTS.body },
  pinLabelTextActive: { color: '#FFFFFF' },
  zoomControls: { position: 'absolute', top: 10, right: 10, gap: 6 },
  zoomBtn: { width: 32, height: 32, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.95)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.border },
  zoomText: { fontSize: 18, fontWeight: '800', color: COLORS.text, lineHeight: 20 },
  openOsmPill: { position: 'absolute', bottom: 8, right: 8, backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1, borderColor: COLORS.border },
  openOsmText: { color: COLORS.primary, fontSize: 10.5, fontWeight: '700', fontFamily: FONTS.body },
  emptyBox: { backgroundColor: COLORS.white, borderRadius: RADIUS.card, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: COLORS.border, marginBottom: 12 },
  emptyTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text, fontFamily: FONTS.heading },
  emptySub: { fontSize: 12.5, color: COLORS.muted, textAlign: 'center', marginTop: 4, fontFamily: FONTS.body },
  resetFilterBtn: { backgroundColor: COLORS.primaryLight, borderRadius: 99, paddingHorizontal: 14, minHeight: 36, justifyContent: 'center', marginTop: 10 },
  resetFilterText: { color: COLORS.primary, fontWeight: '700', fontSize: 12.5, fontFamily: FONTS.body },
  selectedMemberCard: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: COLORS.white, borderRadius: RADIUS.card, padding: 12, borderWidth: 1, borderColor: COLORS.border, marginBottom: 12 },
  memberAvatar: { width: 40, height: 40, borderRadius: 99, alignItems: 'center', justifyContent: 'center' },
  memberAvatarText: { color: '#FFFFFF', fontWeight: '800', fontSize: 15, fontFamily: FONTS.heading },
  memberName: { fontSize: 14.5, fontWeight: '700', color: COLORS.text, fontFamily: FONTS.heading },
  memberMeta: { fontSize: 12, color: COLORS.muted, fontFamily: FONTS.body, marginTop: 2 },
  callBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: COLORS.primaryLight, borderRadius: 99, paddingHorizontal: 12, minHeight: 36 },
  callBtnText: { color: COLORS.primary, fontWeight: '700', fontSize: 12.5, fontFamily: FONTS.body },
  searchRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  searchInput: { flex: 1, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, paddingHorizontal: 12, minHeight: 42, fontSize: 14, color: COLORS.text, fontFamily: FONTS.body },
  applyBtn: { backgroundColor: COLORS.primary, borderRadius: 12, paddingHorizontal: 16, minHeight: 42, justifyContent: 'center' },
  applyText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13.5, fontFamily: FONTS.body },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, paddingBottom: 8 },
  chip: { backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border, borderRadius: 99, paddingHorizontal: 12, minHeight: 34, justifyContent: 'center' },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 12, fontWeight: '600', color: COLORS.text, fontFamily: FONTS.body },
  chipTextActive: { color: '#FFFFFF' },
});
