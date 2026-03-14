import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getRooms } from '../api/wordpress';
import RoomCard from '../components/PostCard';

const COLORS = {
  gold: '#C8973A',
  dark: '#0F172A',
  gray: '#64748B',
  lightBg: '#F8FAFC',
  white: '#FFFFFF',
  border: '#E2E8F0',
};

export default function RoomsScreen({ navigation }) {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    getRooms(1, 50)
      .then(setRooms)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = rooms.filter((r) =>
    !search.trim() ||
    r.name.toLowerCase().includes(search.toLowerCase()) ||
    (r.short_description || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* ── Search bar ─────────────────────────────────── */}
      <View style={styles.searchWrap}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search rooms…"
          placeholderTextColor={COLORS.gray}
          value={search}
          onChangeText={setSearch}
          clearButtonMode="while-editing"
        />
      </View>

      {loading && (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.gold} />
          <Text style={styles.centerText}>Loading rooms…</Text>
        </View>
      )}

      {error && (
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={load}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      {!loading && !error && (
        <FlatList
          data={filtered}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <View style={styles.cardWrap}>
              <RoomCard
                room={item}
                onPress={() => navigation.navigate('RoomDetail', { slug: item.slug, name: item.name })}
              />
            </View>
          )}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              {search ? 'No rooms match your search.' : 'No rooms available.'}
            </Text>
          }
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.lightBg },
  searchWrap: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  searchInput: {
    backgroundColor: COLORS.lightBg,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.dark,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  listContent: { padding: 16, gap: 0 },
  cardWrap: { marginBottom: 4 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30, gap: 12 },
  centerText: { color: COLORS.gray, fontSize: 14 },
  errorText: { color: '#DC2626', fontSize: 14, textAlign: 'center' },
  retryBtn: { backgroundColor: '#DC2626', borderRadius: 8, paddingHorizontal: 20, paddingVertical: 10 },
  retryText: { color: COLORS.white, fontWeight: '700' },
  emptyText: { textAlign: 'center', color: COLORS.gray, fontSize: 14, marginTop: 40 },
});
