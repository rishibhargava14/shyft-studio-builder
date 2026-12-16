/**
 * Whitelists and validates all owner edits and day-to-day operational overrides.
 */
const TEXT = {
  name: 60, city: 80, hours: 80, headline: 120, sub: 220, about: 800,
  notice: 120, dailyNote: 120, address: 160, instagram: 40,
  listTitle: 40, accent: 7, signature: 60, fulfillment: 60
};
const DAILY_STATUSES = new Set(['auto', 'open_override', 'closed_override']);
const photo = v => typeof v === 'string' && v.length < 400000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v) ? v : '';

module.exports = (p, e = {}) => {
  const o = { ...p };
  for (const [k, n] of Object.entries(TEXT)) {
    if (typeof e[k] === 'string') o[k] = e[k].trim().slice(0, n);
  }
  for (const k of ['name', 'city', 'hours']) {
    if (!o[k]) o[k] = p[k];
  }
  if (typeof e.dailyStatus === 'string' && DAILY_STATUSES.has(e.dailyStatus)) {
    o.dailyStatus = e.dailyStatus;
  }
  const tel = String(e.phone || '').replace(/\D/g, '');
  if (tel.length >= 10) o.phone = tel.slice(-10);
  if (Number.isInteger(e.look)) o.look = Math.abs(e.look) % 1000;
  if ('hero' in e) o.hero = photo(e.hero);
  if (Array.isArray(e.products)) {
    o.productsCustom = true;
    o.products = e.products.slice(0, 12).map(i => ({
      name: String(i.name || '').slice(0, 60),
      price: String(i.price || '').slice(0, 12),
      desc: String(i.desc || '').slice(0, 160),
      photo: photo(i.photo)
    })).filter(i => i.name);
  }
  return o;
};
