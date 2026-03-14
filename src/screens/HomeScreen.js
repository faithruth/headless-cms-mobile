import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Platform,
  StatusBar,
  ActivityIndicator,
  FlatList,
  ImageBackground,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getRooms, HOTEL_NAME, HOTEL_TAGLINE } from '../api/wordpress';
import RoomCard from '../components/PostCard';

const COLORS = {
  gold: '#C8973A',
  dark: '#0F172A',
  navy: '#0F3460',
  gray: '#64748B',
  lightBg: '#F8FAFC',
  white: '#FFFFFF',
  error: '#DC2626',
};

const AMENITIES = [
  { icon: '🏊', label: 'Pool' },
  { icon: '🍽️', label: 'Dining' },
  { icon: '💆', label: 'Spa' },
  { icon: '🏋️', label: 'Gym' },
  { icon: '📶', label: 'Wi-Fi' },
  { icon: '🚗', label: 'Parking' },
];

export default function HomeScreen({ navigation }) {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchGuests, setSearchGuests] = useState('2');

  const loadRooms = useCallback(() => {
    setLoading(true);
    setError(null);
    getRooms(1, 12)
      .then(setRooms)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadRooms();
  }, [loadRooms]);

  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  const ListHeader = () => (
    <View>
      {/* ── Hero ─────────────────────────────────────────── */}
      <ImageBackground
        source={{
          uri: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&auto=format&fit=crop',
        }}
        style={styles.hero}
        resizeMode="cover"
      >
        <View style={styles.heroOverlay} />
        <SafeAreaView edges={['top']} style={styles.heroContent}>
          <Text style={styles.heroEyebrow}>Welcome to</Text>
          <Text style={styles.heroName}>{HOTEL_NAME}</Text>
          <Text style={styles.heroTagline}>{HOTEL_TAGLINE}</Text>

          {/* ── Search bar ─────────────────────────────── */}
          <View style={styles.searchCard}>
            <View style={styles.searchRow}>
              <View style={styles.searchField}>
                <Text style={styles.searchLabel}>CHECK IN</Text>
                <Text style={styles.searchValue}>{today}</Text>
              </View>
              <View style={styles.searchDivider} />
              <View style={styles.searchField}>
                <Text style={styles.searchLabel}>CHECK OUT</Text>
                <Text style={styles.searchValue}>{tomorrow}</Text>
              </View>
              <View style={styles.searchDivider} />
              <View style={styles.searchField}>
                <Text style={styles.searchLabel}>GUESTS</Text>
                <TextInput
                  style={styles.searchInput}
                  value={searchGuests}
                  onChangeText={setSearchGuests}
                  keyboardType="number-pad"
                  maxLength={1}
                />
              </View>
            </View>
            <TouchableOpacity
              style={styles.searchBtn}
              onPress={() => navigation.navigate('Rooms')}
              activeOpacity={0.85}
            >
              <Text style={styles.searchBtnText}>Check Availability</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </ImageBackground>

      {/* ── Amenities strip ────────────────────────────── */}
      <View style={styles.amenitiesStrip}>
        {AMENITIES.map((a) => (
          <View key={a.label} style={styles.amenityItem}>
            <Text style={styles.amenityIcon}>{a.icon}</Text>
            <Text style={styles.amenityLabel}>{a.label}</Text>
          </View>
        ))}
      </View>

      {/* ── "Why us" cards ─────────────────────────────── */}
      <View style={styles.section}>
        <Text style={styles.sectionEyebrow}>EXPERIENCE LUXURY</Text>
        <Text style={styles.sectionTitle}>Why Choose Us?</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.whyScroll}>
          {[
            { icon: '🏆', title: 'Award-Winning', desc: 'Recognised for excellence in hospitality.' },
            { icon: '🌅', title: 'Prime Location', desc: 'Stunning views & perfect access.' },
            { icon: '✨', title: 'Luxury Rooms', desc: 'Handpicked furnishings & premium amenities.' },
          ].map((w) => (
            <View key={w.title} style={styles.whyCard}>
              <Text style={styles.whyIcon}>{w.icon}</Text>
              <Text style={styles.whyTitle}>{w.title}</Text>
              <Text style={styles.whyDesc}>{w.desc}</Text>
            </View>
          ))}
        </ScrollView>
      </View>

      {/* ── Rooms section header ───────────────────────── */}
      <View style={styles.section}>
        <Text style={styles.sectionEyebrow}>ACCOMMODATIONS</Text>
        <Text style={styles.sectionTitle}>Rooms &amp; Suites</Text>
        <Text style={styles.sectionSub}>
          From classic rooms to beachfront suites — find your perfect stay.
        </Text>
      </View>

      {/* Error state */}
      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>Could not load rooms: {error}</Text>
          <TouchableOpacity onPress={loadRooms} style={styles.retryBtn}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Loading skeleton */}
      {loading && (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={COLORS.gold} />
          <Text style={styles.loadingText}>Loading rooms…</Text>
        </View>
      )}
    </View>
  );

  const ListFooter = () => (
    <View style={styles.ctaBanner}>
      <Text style={styles.ctaTitle}>Ready for an Unforgettable Stay?</Text>
      <Text style={styles.ctaSub}>Book directly for the best rates.</Text>
      <TouchableOpacity
        style={styles.ctaBtn}
        onPress={() => navigation.navigate('Booking')}
        activeOpacity={0.85}
      >
        <Text style={styles.ctaBtnText}>Book Now</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <FlatList
      data={!loading && !error ? rooms : []}
      keyExtractor={(item) => String(item.id)}
      renderItem={({ item }) => (
        <View style={styles.cardWrap}>
          <RoomCard
            room={item}
            onPress={() => navigation.navigate('RoomDetail', { slug: item.slug, name: item.name })}
          />
        </View>
      )}
      ListHeaderComponent={<ListHeader />}
      ListFooterComponent={<ListFooter />}
      contentContainerStyle={styles.listContent}
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  listContent: {
    backgroundColor: COLORS.lightBg,
  },

  /* Hero */
  hero: {
    minHeight: 520,
    justifyContent: 'flex-end',
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(10, 15, 30, 0.65)',
  },
  heroContent: {
    padding: 20,
    paddingBottom: 0,
  },
  heroEyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2.5,
    color: COLORS.gold,
    marginBottom: 6,
  },
  heroName: {
    fontSize: 36,
    fontWeight: '900',
    color: COLORS.white,
    lineHeight: 42,
    marginBottom: 8,
  },
  heroTagline: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.75)',
    lineHeight: 21,
    marginBottom: 24,
  },

  /* Search card */
  searchCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: -1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  searchField: {
    flex: 1,
    alignItems: 'center',
  },
  searchLabel: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.2,
    color: COLORS.gray,
    marginBottom: 4,
  },
  searchValue: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.dark,
  },
  searchInput: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.dark,
    textAlign: 'center',
    padding: 0,
    minWidth: 30,
  },
  searchDivider: {
    width: 1,
    height: 32,
    backgroundColor: '#E2E8F0',
    marginHorizontal: 4,
  },
  searchBtn: {
    backgroundColor: COLORS.gold,
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
  },
  searchBtnText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 14,
    letterSpacing: 0.3,
  },

  /* Amenities */
  amenitiesStrip: {
    flexDirection: 'row',
    backgroundColor: COLORS.dark,
    padding: 16,
    justifyContent: 'space-around',
    flexWrap: 'wrap',
    gap: 8,
  },
  amenityItem: {
    alignItems: 'center',
    minWidth: 50,
  },
  amenityIcon: { fontSize: 20, marginBottom: 4 },
  amenityLabel: { fontSize: 10, color: 'rgba(255,255,255,0.7)', fontWeight: '600' },

  /* Sections */
  section: {
    paddingHorizontal: 20,
    paddingTop: 32,
    paddingBottom: 8,
    backgroundColor: COLORS.white,
  },
  sectionEyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2,
    color: COLORS.gold,
    marginBottom: 6,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.dark,
    marginBottom: 8,
  },
  sectionSub: {
    fontSize: 14,
    color: COLORS.gray,
    lineHeight: 21,
  },

  /* Why us */
  whyScroll: {
    marginTop: 16,
    marginHorizontal: -20,
    paddingHorizontal: 20,
  },
  whyCard: {
    backgroundColor: COLORS.lightBg,
    borderRadius: 14,
    padding: 18,
    width: 190,
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  whyIcon: { fontSize: 28, marginBottom: 10 },
  whyTitle: { fontSize: 14, fontWeight: '700', color: COLORS.dark, marginBottom: 6 },
  whyDesc: { fontSize: 12, color: COLORS.gray, lineHeight: 18 },

  /* Room cards */
  cardWrap: {
    paddingHorizontal: 16,
    backgroundColor: COLORS.white,
  },

  /* Error */
  errorBox: {
    margin: 20,
    padding: 16,
    backgroundColor: '#FEF2F2',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  errorText: { color: COLORS.error, fontSize: 14, marginBottom: 10 },
  retryBtn: {
    backgroundColor: COLORS.error,
    borderRadius: 8,
    padding: 10,
    alignItems: 'center',
  },
  retryText: { color: COLORS.white, fontWeight: '700', fontSize: 13 },

  /* Loading */
  loadingWrap: {
    padding: 40,
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.white,
  },
  loadingText: { color: COLORS.gray, fontSize: 14 },

  /* CTA banner */
  ctaBanner: {
    backgroundColor: COLORS.dark,
    padding: 32,
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  ctaTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.white,
    textAlign: 'center',
  },
  ctaSub: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.65)',
    marginBottom: 8,
  },
  ctaBtn: {
    backgroundColor: COLORS.gold,
    borderRadius: 10,
    paddingHorizontal: 32,
    paddingVertical: 14,
  },
  ctaBtnText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 15,
  },
});
