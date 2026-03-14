// ── WordPress / WP Hotelier REST API ──────────────────────────
// For iOS Simulator or Android Emulator on the same Mac, use:
//   http://headless-cms.local/wp-json
// For a physical device on the same network, use your LAN IP:
//   http://192.168.x.x/wp-json
export const BASE_URL = 'http://headless-cms.local/wp-json';

export const HOTEL_NAME = 'Grand Hotelier';
export const HOTEL_TAGLINE = 'Luxury Stays, Unforgettable Experiences';

async function apiFetch(endpoint) {
  const res = await fetch(`${BASE_URL}${endpoint}`);
  if (!res.ok) {
    throw new Error(`API error ${res.status}: ${res.statusText}`);
  }
  return res.json();
}

/** Format cents → currency string, e.g. 11500 → "$115" */
export function formatPrice(cents) {
  if (!cents) return null;
  return `$${(cents / 100).toLocaleString('en-US', { minimumFractionDigits: 0 })}`;
}

/** Get min price across all variations */
export function getRoomMinPrice(room) {
  const prices = (room.variations || []).map((v) => v.min_price).filter(Boolean);
  return prices.length ? Math.min(...prices) : null;
}

/** Returns all published rooms from Hotelier */
export async function getRooms(page = 1, perPage = 12) {
  return apiFetch(`/hotelier/v1/rooms?per_page=${perPage}&page=${page}`);
}

/** Returns a single room by slug */
export async function getRoom(slug) {
  const rooms = await apiFetch(`/hotelier/v1/rooms?slug=${encodeURIComponent(slug)}`);
  if (Array.isArray(rooms) && rooms.length) return rooms[0];
  const all = await apiFetch('/hotelier/v1/rooms?per_page=100');
  const found = all.find((r) => r.slug === slug);
  if (!found) throw new Error('Room not found');
  return found;
}

/** Strips HTML tags */
export function stripHtml(html = '') {
  return html.replace(/<[^>]+>/g, '').trim();
}
