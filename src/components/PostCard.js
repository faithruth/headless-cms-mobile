import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { formatPrice, getRoomMinPrice } from '../api/wordpress';

const COLORS = {
  gold: '#C8973A',
  dark: '#0F172A',
  gray: '#64748B',
  lightBg: '#F8FAFC',
  border: '#E2E8F0',
  badge: '#FEF3C7',
  badgeText: '#92400E',
  green: '#16A34A',
};

export default function RoomCard({ room, onPress }) {
  const imageUrl = room.featured_image?.url ?? null;
  const minPrice = getRoomMinPrice(room);
  const priceStr = formatPrice(minPrice);
  const category = room.categories?.[0]?.name ?? '';
  const topFacilities = (room.facilities || []).slice(0, 3).map((f) => f.name);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.88}>
      {/* Image */}
      <View style={styles.imgWrap}>
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} style={styles.image} resizeMode="cover" />
        ) : (
          <View style={[styles.image, styles.imgPlaceholder]} />
        )}
        {!!category && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{category.toUpperCase()}</Text>
          </View>
        )}
      </View>

      {/* Body */}
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>
          {room.name}
        </Text>

        {/* Meta row */}
        <View style={styles.metaRow}>
          {!!room.room_size && (
            <View style={styles.metaChip}>
              <Text style={styles.metaText}>📐 {room.room_size} m²</Text>
            </View>
          )}
          {room.max_guests > 0 && (
            <View style={styles.metaChip}>
              <Text style={styles.metaText}>👤 {room.max_guests}</Text>
            </View>
          )}
          {!!room.bed_size && (
            <View style={styles.metaChip}>
              <Text style={styles.metaText}>🛏 {room.bed_size}</Text>
            </View>
          )}
        </View>

        {/* Facilities */}
        {topFacilities.length > 0 && (
          <View style={styles.facilitiesRow}>
            {topFacilities.map((name, i) => (
              <Text key={i} style={styles.facilityChip}>
                ✓ {name}
              </Text>
            ))}
          </View>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <View>
            {priceStr ? (
              <>
                <Text style={styles.priceFrom}>From</Text>
                <Text style={styles.priceAmount}>
                  {priceStr}
                  <Text style={styles.priceNight}>/night</Text>
                </Text>
              </>
            ) : (
              <Text style={styles.priceContact}>Contact for price</Text>
            )}
          </View>
          <View style={styles.ctaBtn}>
            <Text style={styles.ctaText}>View Room</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  imgWrap: {
    position: 'relative',
    width: '100%',
    aspectRatio: 16 / 10,
    backgroundColor: COLORS.border,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imgPlaceholder: {
    backgroundColor: '#1e3a5f',
  },
  badge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: COLORS.badge,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.badgeText,
    letterSpacing: 0.8,
  },
  body: {
    padding: 14,
    gap: 8,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.dark,
    lineHeight: 21,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 2,
  },
  metaChip: {
    backgroundColor: COLORS.lightBg,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  metaText: {
    fontSize: 11,
    color: COLORS.gray,
    fontWeight: '500',
  },
  facilitiesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
    marginTop: 2,
  },
  facilityChip: {
    fontSize: 10,
    color: '#475569',
    backgroundColor: COLORS.lightBg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 4,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  priceFrom: {
    fontSize: 10,
    color: COLORS.gray,
    fontWeight: '500',
  },
  priceAmount: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.dark,
  },
  priceNight: {
    fontSize: 11,
    fontWeight: '400',
    color: COLORS.gray,
  },
  priceContact: {
    fontSize: 13,
    color: COLORS.gray,
  },
  ctaBtn: {
    backgroundColor: COLORS.gold,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  ctaText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#fff',
  },
});

