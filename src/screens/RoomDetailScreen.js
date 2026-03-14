import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Linking,
  Share,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getRoom, formatPrice, getRoomMinPrice } from '../api/wordpress';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const COLORS = {
  gold: '#C8973A',
  dark: '#0F172A',
  navy: '#0F3460',
  gray: '#64748B',
  lightBg: '#F8FAFC',
  white: '#FFFFFF',
  success: '#059669',
  border: '#E2E8F0',
};

const FACILITY_ICONS = {
  wifi: '📶', pool: '🏊', gym: '🏋️', spa: '💆', parking: '🚗',
  restaurant: '🍽️', bar: '🍸', ac: '❄️', tv: '📺', safe: '🔒',
  bathtub: '🛁', shower: '🚿', balcony: '🌅', kitchen: '🍳',
  'non-smoking': '🚭', pets: '🐶', laundry: '👕', concierge: '🛎️',
};

function facilityIcon(name = '') {
  const key = name.toLowerCase().replace(/\s+/g, '');
  for (const [k, v] of Object.entries(FACILITY_ICONS)) {
    if (key.includes(k)) return v;
  }
  return '✓';
}

export default function RoomDetailScreen({ route, navigation }) {
  const { slug, name } = route.params;
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeImg, setActiveImg] = useState(0);

  useEffect(() => {
    navigation.setOptions({ title: name || 'Room Detail' });
    getRoom(slug)
      .then(setRoom)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.gold} />
        <Text style={styles.loadingText}>Loading room…</Text>
      </View>
    );
  }

  if (error || !room) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error || 'Room not found.'}</Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnText}>← Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const images = [];
  if (room.featured_image?.url) images.push(room.featured_image.url);
  (room.gallery || []).forEach((g) => g?.url && images.push(g.url));
  const displayImages = images.length ? images : ['https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800'];

  const minPrice = getRoomMinPrice(room);
  const variations = room.variations || [];

  const bookingUrl = `http://headless-cms.local/booking/?room=${room.slug}`;

  const handleBook = () => {
    Linking.openURL(bookingUrl).catch(() => {
      alert('Could not open booking page. Make sure you are on the same network.');
    });
  };

  const handleShare = () => {
    Share.share({ title: room.name, message: `Check out ${room.name} at Grand Hotelier!` });
  };

  const paragraphs = (room.description || room.short_description || '')
    .replace(/<[^>]+>/g, '')
    .split(/\n\n+/)
    .filter(Boolean);

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ── Image gallery ─────────────────────────────── */}
        <View style={styles.galleryWrap}>
          <Image
            source={{ uri: displayImages[activeImg] }}
            style={styles.mainImage}
            resizeMode="cover"
          />
          {displayImages.length > 1 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.thumbRow}
              contentContainerStyle={styles.thumbContent}
            >
              {displayImages.map((uri, i) => (
                <TouchableOpacity key={i} onPress={() => setActiveImg(i)} activeOpacity={0.8}>
                  <Image
                    source={{ uri }}
                    style={[styles.thumb, i === activeImg && styles.thumbActive]}
                    resizeMode="cover"
                  />
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </View>

        <View style={styles.body}>
          {/* ── Name + share ─────────────────────────────── */}
          <View style={styles.nameRow}>
            <Text style={styles.roomName}>{room.name}</Text>
            <TouchableOpacity onPress={handleShare} style={styles.shareBtn}>
              <Text style={styles.shareIcon}>⬆️</Text>
            </TouchableOpacity>
          </View>

          {/* ── Categories ───────────────────────────────── */}
          {(room.categories || []).length > 0 && (
            <View style={styles.tagRow}>
              {room.categories.map((c) => (
                <Text key={c.term_id} style={styles.tag}>{c.name}</Text>
              ))}
            </View>
          )}

          {/* ── Stats ────────────────────────────────────── */}
          <View style={styles.statsRow}>
            {room.room_size ? (
              <View style={styles.statItem}>
                <Text style={styles.statIcon}>📐</Text>
                <Text style={styles.statVal}>{room.room_size}</Text>
              </View>
            ) : null}
            <View style={styles.statItem}>
              <Text style={styles.statIcon}>👤</Text>
              <Text style={styles.statVal}>Up to {room.max_guests} guests</Text>
            </View>
            {room.bed_size ? (
              <View style={styles.statItem}>
                <Text style={styles.statIcon}>🛏️</Text>
                <Text style={styles.statVal}>{room.bed_size}</Text>
              </View>
            ) : null}
          </View>

          {/* ── Description ──────────────────────────────── */}
          {paragraphs.length > 0 && (
            <View style={styles.descSection}>
              <Text style={styles.sectionLabel}>About This Room</Text>
              {paragraphs.map((p, i) => (
                <Text key={i} style={styles.descPara}>{p}</Text>
              ))}
            </View>
          )}

          {/* ── Facilities ───────────────────────────────── */}
          {(room.facilities || []).length > 0 && (
            <View style={styles.facilitiesSection}>
              <Text style={styles.sectionLabel}>Facilities &amp; Amenities</Text>
              <View style={styles.facilitiesGrid}>
                {room.facilities.map((f, i) => (
                  <View key={i} style={styles.facilityItem}>
                    <Text style={styles.facilityIcon}>{facilityIcon(f.name)}</Text>
                    <Text style={styles.facilityLabel}>{f.name}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* ── Rate options ─────────────────────────────── */}
          {variations.length > 0 && (
            <View style={styles.ratesSection}>
              <Text style={styles.sectionLabel}>Available Rates</Text>
              {variations.map((v, i) => (
                <View key={i} style={styles.rateCard}>
                  <View style={styles.rateTop}>
                    <Text style={styles.rateName}>{v.rate_name || `Rate ${i + 1}`}</Text>
                    {v.is_cancellable === '1' && (
                      <Text style={styles.rateBadge}>Free Cancellation</Text>
                    )}
                  </View>
                  {v.rate_description ? (
                    <Text style={styles.rateDesc}>{v.rate_description}</Text>
                  ) : null}
                  <View style={styles.ratePriceRow}>
                    <Text style={styles.ratePrice}>{formatPrice(v.min_price)}</Text>
                    <Text style={styles.ratePerNight}>/night</Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* ── Sticky booking footer ─────────────────────── */}
      <View style={styles.footer}>
        <View style={styles.footerPrice}>
          {minPrice && (
            <>
              <Text style={styles.footerPriceLabel}>From</Text>
              <Text style={styles.footerPriceVal}>{formatPrice(minPrice)}</Text>
              <Text style={styles.footerPriceUnit}>/night</Text>
            </>
          )}
        </View>
        <TouchableOpacity style={styles.bookBtn} onPress={handleBook} activeOpacity={0.85}>
          <Text style={styles.bookBtnText}>Book This Room</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.white },

  /* Loading / Error */
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30, gap: 14 },
  loadingText: { color: COLORS.gray, fontSize: 14 },
  errorText: { color: '#DC2626', fontSize: 14, textAlign: 'center' },
  backBtn: { backgroundColor: COLORS.dark, borderRadius: 8, paddingHorizontal: 20, paddingVertical: 12 },
  backBtnText: { color: COLORS.white, fontWeight: '700' },

  /* Gallery */
  galleryWrap: { backgroundColor: COLORS.dark },
  mainImage: { width: SCREEN_WIDTH, height: 280 },
  thumbRow: { backgroundColor: 'rgba(0,0,0,0.5)' },
  thumbContent: { paddingHorizontal: 12, paddingVertical: 10, gap: 8 },
  thumb: { width: 64, height: 48, borderRadius: 6, borderWidth: 2, borderColor: 'transparent' },
  thumbActive: { borderColor: COLORS.gold },

  /* Body */
  body: { padding: 20 },

  nameRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 10 },
  roomName: { flex: 1, fontSize: 22, fontWeight: '800', color: COLORS.dark, lineHeight: 30, marginRight: 10 },
  shareBtn: { padding: 6 },
  shareIcon: { fontSize: 20 },

  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 16 },
  tag: {
    backgroundColor: '#EFF6FF', color: COLORS.navy,
    fontSize: 11, fontWeight: '700', paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: 20, borderWidth: 1, borderColor: '#BFDBFE',
  },

  statsRow: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20,
    backgroundColor: COLORS.lightBg, borderRadius: 12, padding: 14,
  },
  statItem: { flexDirection: 'row', alignItems: 'center', gap: 6, marginRight: 4 },
  statIcon: { fontSize: 16 },
  statVal: { fontSize: 13, color: COLORS.dark, fontWeight: '600' },

  /* Description */
  descSection: { marginBottom: 24 },
  sectionLabel: { fontSize: 13, fontWeight: '800', letterSpacing: 1, color: COLORS.gold, marginBottom: 12, textTransform: 'uppercase' },
  descPara: { fontSize: 14, color: COLORS.gray, lineHeight: 22, marginBottom: 8 },

  /* Facilities */
  facilitiesSection: { marginBottom: 24 },
  facilitiesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  facilityItem: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: COLORS.lightBg, borderRadius: 8,
    paddingHorizontal: 12, paddingVertical: 8,
    borderWidth: 1, borderColor: COLORS.border,
  },
  facilityIcon: { fontSize: 14 },
  facilityLabel: { fontSize: 12, color: COLORS.dark, fontWeight: '600' },

  /* Rates */
  ratesSection: { marginBottom: 28 },
  rateCard: {
    backgroundColor: COLORS.lightBg, borderRadius: 12,
    padding: 14, marginBottom: 10,
    borderWidth: 1, borderColor: COLORS.border,
  },
  rateTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  rateName: { fontSize: 14, fontWeight: '700', color: COLORS.dark },
  rateBadge: {
    backgroundColor: '#ECFDF5', color: COLORS.success,
    fontSize: 10, fontWeight: '700', paddingHorizontal: 8, paddingVertical: 3,
    borderRadius: 10,
  },
  rateDesc: { fontSize: 12, color: COLORS.gray, marginBottom: 8, lineHeight: 18 },
  ratePriceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 2 },
  ratePrice: { fontSize: 20, fontWeight: '800', color: COLORS.gold },
  ratePerNight: { fontSize: 12, color: COLORS.gray },

  /* Footer */
  footer: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingVertical: 14,
    backgroundColor: COLORS.white, borderTopWidth: 1, borderTopColor: COLORS.border,
    shadowColor: '#000', shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.08, shadowRadius: 12,
    elevation: 8,
  },
  footerPrice: { flexDirection: 'row', alignItems: 'baseline', gap: 3 },
  footerPriceLabel: { fontSize: 12, color: COLORS.gray },
  footerPriceVal: { fontSize: 22, fontWeight: '900', color: COLORS.dark },
  footerPriceUnit: { fontSize: 12, color: COLORS.gray },
  bookBtn: {
    backgroundColor: COLORS.gold, borderRadius: 12,
    paddingHorizontal: 28, paddingVertical: 14,
  },
  bookBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 15 },
});
