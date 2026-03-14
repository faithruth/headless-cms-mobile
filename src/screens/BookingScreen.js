import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
  ImageBackground,
  KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getRoomTypes, HOTEL_NAME } from '../api/wordpress';

const COLORS = {
  gold: '#C8973A',
  dark: '#0F172A',
  navy: '#1E293B',
  gray: '#64748B',
  light: '#F8FAFC',
  white: '#FFFFFF',
  border: '#E2E8F0',
  error: '#DC2626',
};

const today = () => new Date().toISOString().split('T')[0];
const addDays = (n) => new Date(Date.now() + n * 86400000).toISOString().split('T')[0];

function nightsBetween(a, b) {
  const diff = (new Date(b) - new Date(a)) / 86400000;
  return diff > 0 ? Math.round(diff) : 0;
}

const PERKS = [
  { icon: '💰', label: 'Best Rate Guarantee' },
  { icon: '🔓', label: 'Free Cancellation' },
  { icon: '☎️', label: '24/7 Concierge' },
  { icon: '🎁', label: 'Exclusive Perks' },
];

const POLICIES = [
  { title: 'Check-In / Check-Out', body: 'Check-in from 3:00 PM · Check-out by 11:00 AM' },
  { title: 'Payment', body: 'No payment charged at booking. Card held as guarantee.' },
  { title: 'Cancellation', body: 'Free cancellation up to 48 hours before arrival.' },
  { title: 'Children & Pets', body: 'Children of all ages welcome. Contact us about pets.' },
];

export default function BookingScreen({ navigation }) {
  const [checkIn, setCheckIn]   = useState(today());
  const [checkOut, setCheckOut] = useState(addDays(2));
  const [guests, setGuests]     = useState(2);
  const [roomTypes, setRoomTypes] = useState([]);
  const [roomType, setRoomType]   = useState('');
  const [error, setError]         = useState('');

  useEffect(() => {
    getRoomTypes().then(setRoomTypes).catch(() => {});
  }, []);

  const nights = nightsBetween(checkIn, checkOut);

  const handleGuests = (delta) =>
    setGuests((g) => Math.min(10, Math.max(1, g + delta)));

  const handleSearch = () => {
    if (!checkIn || !checkOut) {
      setError('Please enter both check-in and check-out dates.');
      return;
    }
    if (checkIn >= checkOut) {
      setError('Check-out must be after check-in.');
      return;
    }
    setError('');
    navigation.navigate('Availability', { checkIn, checkOut, guests, roomType });
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* ── Hero ─────────────────────────────────────────── */}
        <ImageBackground
          source={{ uri: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800&auto=format&fit=crop' }}
          style={styles.hero}
          resizeMode="cover"
        >
          <View style={styles.heroOverlay} />
          <SafeAreaView edges={['top']} style={styles.heroContent}>
            <Text style={styles.heroEyebrow}>Reserve Your Stay</Text>
            <Text style={styles.heroTitle}>Book a Room</Text>
            <Text style={styles.heroSub}>Direct booking · Best rates · No hidden fees</Text>
          </SafeAreaView>
        </ImageBackground>

        {/* ── Form card ─────────────────────────────────────── */}
        <View style={styles.formCard}>
          <Text style={styles.formHeading}>Find Your Perfect Room</Text>

          {!!error && <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View>}

          {/* Dates */}
          <View style={styles.row}>
            <View style={styles.fieldHalf}>
              <Text style={styles.fieldLabel}>CHECK IN (YYYY-MM-DD)</Text>
              <TextInput
                style={styles.input}
                value={checkIn}
                onChangeText={setCheckIn}
                placeholder="2026-03-14"
                placeholderTextColor={COLORS.gray}
                keyboardType="numbers-and-punctuation"
                maxLength={10}
              />
            </View>
            <View style={styles.fieldHalf}>
              <Text style={styles.fieldLabel}>CHECK OUT (YYYY-MM-DD)</Text>
              <TextInput
                style={styles.input}
                value={checkOut}
                onChangeText={setCheckOut}
                placeholder="2026-03-16"
                placeholderTextColor={COLORS.gray}
                keyboardType="numbers-and-punctuation"
                maxLength={10}
              />
            </View>
          </View>

          {nights > 0 && (
            <Text style={styles.nightsNote}>
              {nights} night{nights !== 1 ? 's' : ''} selected
            </Text>
          )}

          {/* Guests */}
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>GUESTS</Text>
            <View style={styles.guestsRow}>
              <TouchableOpacity style={styles.guestBtn} onPress={() => handleGuests(-1)}>
                <Text style={styles.guestBtnText}>−</Text>
              </TouchableOpacity>
              <Text style={styles.guestCount}>{guests}</Text>
              <TouchableOpacity style={styles.guestBtn} onPress={() => handleGuests(1)}>
                <Text style={styles.guestBtnText}>+</Text>
              </TouchableOpacity>
              <Text style={styles.guestLabel}>guest{guests !== 1 ? 's' : ''}</Text>
            </View>
          </View>

          {/* Room type - shown only if API has types */}
          {roomTypes.length > 0 && (
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>ROOM TYPE (optional)</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeScroll}>
                <TouchableOpacity
                  style={[styles.typeChip, !roomType && styles.typeChipActive]}
                  onPress={() => setRoomType('')}
                >
                  <Text style={[styles.typeChipText, !roomType && styles.typeChipTextActive]}>Any</Text>
                </TouchableOpacity>
                {roomTypes.map((t) => (
                  <TouchableOpacity
                    key={t.term_id || t.id}
                    style={[styles.typeChip, roomType === t.slug && styles.typeChipActive]}
                    onPress={() => setRoomType(t.slug)}
                  >
                    <Text style={[styles.typeChipText, roomType === t.slug && styles.typeChipTextActive]}>
                      {t.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}

          <TouchableOpacity style={styles.submitBtn} onPress={handleSearch} activeOpacity={0.85}>
            <Text style={styles.submitBtnText}>Check Availability →</Text>
          </TouchableOpacity>
        </View>

        {/* ── Perks ─────────────────────────────────────────── */}
        <View style={styles.perksSection}>
          {PERKS.map((p) => (
            <View key={p.label} style={styles.perkItem}>
              <Text style={styles.perkIcon}>{p.icon}</Text>
              <Text style={styles.perkLabel}>{p.label}</Text>
            </View>
          ))}
        </View>

        {/* ── Policies ──────────────────────────────────────── */}
        <View style={styles.policiesSection}>
          <Text style={styles.policiesTitle}>Booking Policies</Text>
          {POLICIES.map((p) => (
            <View key={p.title} style={styles.policy}>
              <Text style={styles.policyTitle}>{p.title}</Text>
              <Text style={styles.policyBody}>{p.body}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: COLORS.light },

  /* Hero */
  hero: { height: 280, justifyContent: 'flex-end' },
  heroOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(10,15,30,0.7)' },
  heroContent: { padding: 20, paddingBottom: 0 },
  heroEyebrow: { fontSize: 10, fontWeight: '800', letterSpacing: 2.5, color: COLORS.gold, marginBottom: 6 },
  heroTitle: { fontSize: 30, fontWeight: '900', color: COLORS.white, marginBottom: 6 },
  heroSub: { fontSize: 13, color: 'rgba(255,255,255,0.65)', marginBottom: 24 },

  /* Form card */
  formCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    margin: 16,
    marginTop: -20,
    padding: 20,
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15, shadowRadius: 20, elevation: 10,
  },
  formHeading: { fontSize: 17, fontWeight: '800', color: COLORS.dark, marginBottom: 18 },
  errorBox: { backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA', borderRadius: 8, padding: 10, marginBottom: 14 },
  errorText: { color: COLORS.error, fontSize: 13 },
  nightsNote: { fontSize: 12, fontWeight: '700', color: COLORS.gold, marginTop: -8, marginBottom: 12 },

  /* Fields */
  row: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  fieldHalf: { flex: 1 },
  field: { marginBottom: 14 },
  fieldLabel: { fontSize: 9, fontWeight: '800', letterSpacing: 1.2, color: COLORS.gray, marginBottom: 6, textTransform: 'uppercase' },
  input: {
    borderWidth: 1, borderColor: COLORS.border, borderRadius: 10,
    padding: 12, fontSize: 14, color: COLORS.dark, backgroundColor: COLORS.light,
  },

  /* Guests */
  guestsRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  guestBtn: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: COLORS.dark, alignItems: 'center', justifyContent: 'center',
  },
  guestBtnText: { color: COLORS.white, fontSize: 18, fontWeight: '700', lineHeight: 22 },
  guestCount: { fontSize: 18, fontWeight: '800', color: COLORS.dark, minWidth: 28, textAlign: 'center' },
  guestLabel: { fontSize: 13, color: COLORS.gray },

  /* Room type chips */
  typeScroll: { marginTop: 2 },
  typeChip: {
    borderWidth: 1, borderColor: COLORS.border, borderRadius: 20,
    paddingHorizontal: 14, paddingVertical: 7, marginRight: 8,
    backgroundColor: COLORS.light,
  },
  typeChipActive: { backgroundColor: COLORS.dark, borderColor: COLORS.dark },
  typeChipText: { fontSize: 13, fontWeight: '600', color: COLORS.gray },
  typeChipTextActive: { color: COLORS.white },

  /* Submit */
  submitBtn: {
    backgroundColor: COLORS.gold, borderRadius: 12,
    padding: 15, alignItems: 'center', marginTop: 8,
  },
  submitBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 15 },

  /* Perks */
  perksSection: {
    backgroundColor: COLORS.dark,
    flexDirection: 'row', flexWrap: 'wrap',
    padding: 16, gap: 4,
  },
  perkItem: {
    width: '50%', flexDirection: 'row',
    alignItems: 'center', gap: 8,
    paddingVertical: 10, paddingHorizontal: 8,
  },
  perkIcon: { fontSize: 20 },
  perkLabel: { fontSize: 12, fontWeight: '700', color: COLORS.white, flexShrink: 1 },

  /* Policies */
  policiesSection: { backgroundColor: COLORS.navy, padding: 20, gap: 16 },
  policiesTitle: { fontSize: 16, fontWeight: '800', color: COLORS.white, marginBottom: 4 },
  policy: { borderLeftWidth: 3, borderLeftColor: COLORS.gold, paddingLeft: 12 },
  policyTitle: { fontSize: 12, fontWeight: '700', color: COLORS.gold, marginBottom: 4 },
  policyBody: { fontSize: 12, color: 'rgba(255,255,255,0.65)', lineHeight: 18 },
});
