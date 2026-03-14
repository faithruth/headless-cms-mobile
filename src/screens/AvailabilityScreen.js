import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { checkAvailability, getRooms, getRoomMinPrice, formatPrice } from '../api/wordpress';
import RoomCard from '../components/PostCard';

const COLORS = {
  gold: '#C8973A',
  dark: '#0F172A',
  navy: '#1E293B',
  gray: '#64748B',
  light: '#F8FAFC',
  white: '#FFFFFF',
  border: '#E2E8F0',
  error: '#DC2626',
  warn: '#92400E',
  warnBg: '#FFFBEB',
};

function nightsBetween(a, b) {
  const d = Math.round((new Date(b) - new Date(a)) / 86400000);
  return d > 0 ? d : 1;
}

function fmtDate(iso) {
  if (!iso) return '';
  try {
    return new Date(iso + 'T12:00:00').toLocaleDateString('en-US', {
      month: 'short', day: 'numeric',
    });
  } catch { return iso; }
}

export default function AvailabilityScreen({ route, navigation }) {
  const {
    checkIn  = new Date().toISOString().split('T')[0],
    checkOut = new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0],
    guests   = 2,
  } = route.params || {};

  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState(null);
  const [usedFallback, setUsedFallback] = useState(false);
  const [search, setSearch] = useState('');

  const nights = nightsBetween(checkIn, checkOut);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    setUsedFallback(false);

    checkAvailability({ checkIn, checkOut })
      .then((data) => {
        if (Array.isArray(data) && data.length) {
          setRooms(data);
        } else {
          return getRooms(1, 50).then((all) => {
            setRooms(all);
            setUsedFallback(true);
          });
        }
      })
      .catch(() =>
        getRooms(1, 50).then((all) => {
          setRooms(all);
          setUsedFallback(true);
        })
      )
      .finally(() => setLoading(false));
  }, [checkIn, checkOut]);

  useEffect(() => { load(); }, [load]);

  const filtered = rooms.filter((r) =>
    !search.trim() || r.name.toLowerCase().includes(search.toLowerCase())
  );

  const ListHeader = () => (
    <View>
      {/* ── Search bar panel ─────────────────────── */}
      <View style={styles.barPanel}>
        {/* Dates / guests summary */}
        <View style={styles.barSummary}>
          <Text style={styles.barDates}>
            {fmtDate(checkIn)} → {fmtDate(checkOut)}
          </Text>
          <Text style={styles.barMeta}>
            {nights} night{nights !== 1 ? 's' : ''} · {guests} guest{guests !== 1 ? 's' : ''}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.modifyBtn}
          onPress={() => navigation.navigate('Booking')}
        >
          <Text style={styles.modifyBtnText}>✏️ Modify</Text>
        </TouchableOpacity>
      </View>

      {/* Filter input */}
      <View style={styles.filterWrap}>
        <TextInput
          style={styles.filterInput}
          placeholder="Filter by room name…"
          placeholderTextColor={COLORS.gray}
          value={search}
          onChangeText={setSearch}
          clearButtonMode="while-editing"
        />
      </View>

      {/* Fallback notice */}
      {usedFallback && !loading && (
        <View style={styles.noticeBox}>
          <Text style={styles.noticeText}>
            💡 Showing all rooms — tap a room to check specific availability for your dates.
          </Text>
        </View>
      )}

      {/* Cost note */}
      {!loading && filtered.length > 0 && (() => {
        const minStayPrice = getRoomMinPrice(filtered[0]);
        return minStayPrice ? (
          <View style={styles.costNote}>
            <Text style={styles.costNoteText}>
              Total for {nights} night{nights !== 1 ? 's' : ''} from{' '}
              <Text style={styles.costNotePrice}>{formatPrice(minStayPrice * nights)}</Text>
            </Text>
          </View>
        ) : null;
      })()}

      {/* Heading */}
      <View style={styles.heading}>
        <Text style={styles.headingTitle}>
          {loading ? 'Searching…' : `${filtered.length} Room${filtered.length !== 1 ? 's' : ''} Available`}
        </Text>
      </View>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ListHeader />
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.gold} />
          <Text style={styles.loadingText}>Checking availability…</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!loading && !error && filtered.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <FlatList
          data={[]}
          ListHeaderComponent={<ListHeader />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>🔍</Text>
              <Text style={styles.emptyTitle}>No rooms available</Text>
              <Text style={styles.emptyDesc}>Try adjusting your dates or search.</Text>
              <TouchableOpacity
                style={styles.emptyBtn}
                onPress={() => navigation.navigate('Booking')}
              >
                <Text style={styles.emptyBtnText}>New Search</Text>
              </TouchableOpacity>
            </View>
          }
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <View style={styles.cardWrap}>
            <RoomCard
              room={item}
              onPress={() =>
                navigation.navigate('RoomDetail', {
                  slug: item.slug,
                  name: item.name,
                  checkIn,
                  checkOut,
                  guests,
                })
              }
            />
          </View>
        )}
        ListHeaderComponent={<ListHeader />}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.light },
  listContent: { paddingBottom: 24 },

  /* Bar */
  barPanel: {
    backgroundColor: COLORS.dark,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  barSummary: { gap: 2 },
  barDates: { fontSize: 14, fontWeight: '700', color: COLORS.white },
  barMeta:  { fontSize: 11, color: 'rgba(255,255,255,0.55)' },
  modifyBtn: {
    backgroundColor: 'rgba(200,151,58,0.15)',
    borderWidth: 1, borderColor: 'rgba(200,151,58,0.4)',
    borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6,
  },
  modifyBtnText: { color: COLORS.gold, fontSize: 12, fontWeight: '700' },

  /* Filter */
  filterWrap: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 16, paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  filterInput: {
    backgroundColor: COLORS.light,
    borderRadius: 10, paddingHorizontal: 14, paddingVertical: 9,
    fontSize: 14, color: COLORS.dark,
    borderWidth: 1, borderColor: COLORS.border,
  },

  /* Notices */
  noticeBox: {
    backgroundColor: '#EFF6FF', borderLeftWidth: 3, borderLeftColor: '#3B82F6',
    marginHorizontal: 16, marginVertical: 8, borderRadius: 8, padding: 12,
  },
  noticeText: { fontSize: 12, color: '#1D4ED8', lineHeight: 18 },
  costNote: {
    backgroundColor: COLORS.warnBg, borderWidth: 1, borderColor: '#FDE68A',
    marginHorizontal: 16, borderRadius: 8, padding: 10, marginBottom: 4,
  },
  costNoteText: { fontSize: 13, color: COLORS.warn },
  costNotePrice: { fontWeight: '800' },

  /* Heading */
  heading: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 6 },
  headingTitle: { fontSize: 18, fontWeight: '800', color: COLORS.dark },

  /* Cards */
  cardWrap: { paddingHorizontal: 16, marginBottom: 4 },

  /* Loading */
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loadingText: { fontSize: 14, color: COLORS.gray },

  /* Empty */
  empty: { padding: 40, alignItems: 'center', gap: 8 },
  emptyIcon: { fontSize: 40, marginBottom: 8 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: COLORS.dark, textAlign: 'center' },
  emptyDesc: { fontSize: 13, color: COLORS.gray, textAlign: 'center' },
  emptyBtn: { backgroundColor: COLORS.gold, borderRadius: 10, paddingHorizontal: 24, paddingVertical: 12, marginTop: 8 },
  emptyBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 14 },
});
