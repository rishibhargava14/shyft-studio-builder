/** Update-by-message: deterministic, grounded (only uses what the owner typed), reversible. */
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const PARTS = { hours: ['Opening status', 'Visit us'], dailyStatus: ['Opening status'], dailyNote: ['Announcement banner'], phone: ['Contact buttons'], price: ['Price list'] };
const patch = (field, old, val, say, item) => ({ field, old: old || '', new: val, say, item, sections: PARTS[field] });
const ask = question => ({ question });

function propose(message, p) {
  const m = String(message || '').trim().slice(0, 160), l = m.toLowerCase();
  if (!m) return ask('Tell us what changed.');

  const day = l.match(/\b(sun|mon|tues?|wed(?:nes)?|thu(?:rs)?|fri|satur|sat)(?:day)?(s?)\b/);
  if (/\bclosed\b/.test(l) && day) {
    const d = DAYS.find(x => day[1].startsWith(x.toLowerCase()));
    if (/\b(this|next|coming)\b/.test(l)) return patch('dailyNote', p.dailyNote, m, `show the banner “${m}” until you change it`);
    if (!/\b(every|always|weekly)\b/.test(l) && !day[2]) return ask(`Is that only this week, or every week? Type “closed this ${d}” or “closed every ${d}”.`);
    if (!p.hours) return ask('Your site has no opening hours yet. Add them first.');
    if (p.hours.includes('Closed ' + d)) return ask(`Your site already says closed on ${d}.`);
    return patch('hours', p.hours, `${p.hours} · Closed ${d}`, `mark ${d} as closed every week`);
  }
  const today = l.match(/^(?:we are |we're |shop )?(open|closed) today[.!]?$/);
  if (today) return patch('dailyStatus', p.dailyStatus || 'auto', today[1] + '_override', `show “${today[1]} today”`);
  if (/special|offer/.test(l)) return patch('dailyNote', p.dailyNote, m, `show the banner “${m}”`);
  const phone = l.match(/(?:number|phone|whatsapp)\D*(\d{10})\b/);
  if (phone) return patch('phone', p.phone, phone[1], `change your WhatsApp number to ${phone[1]}`);

  const price = l.match(/(?:₹|rs\.?\s*|\bto\s+|\bis\s+|\bnow\s+)(\d{1,6})\b/);
  const hits = (p.products || []).filter(i => l.includes(i.name.toLowerCase()));
  const item = hits.sort((a, b) => b.name.length - a.name.length)[0];
  if (price && item) return patch('price', item.price, price[1], `change ${item.name} to ₹${price[1]}`, item.name);
  if (/price|₹|\brs\b/.test(l)) return ask('Which item, and what is the new price? Use the name as it appears on your site, like “Masala Chai is ₹20”.');
  return ask('We did not understand that. Try “closed every Sunday”, “today’s special is …” or “Masala Chai is ₹20”.');
}

const snapshot = p => ({
  hours: p.hours || '', phone: p.phone || '', dailyNote: p.dailyNote || '', dailyStatus: p.dailyStatus || 'auto',
  prices: Object.fromEntries((p.products || []).map(i => [i.name, i.price || '']))
});
const restore = (p, s) => ({
  ...p, hours: s.hours, phone: s.phone, dailyNote: s.dailyNote, dailyStatus: s.dailyStatus,
  products: (p.products || []).map(i => Object.hasOwn(s.prices, i.name) ? { ...i, price: s.prices[i.name] } : i)
});
const apply = (p, x) => x.field === 'price'
  ? { ...p, products: p.products.map(i => i.name === x.item ? { ...i, price: x.new } : i) }
  : { ...p, [x.field]: x.new };

module.exports = { propose, apply, snapshot, restore };
