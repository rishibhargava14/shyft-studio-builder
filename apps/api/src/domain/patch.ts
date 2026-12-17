import { activeFacts, Fact } from './facts';

export type Proposal = { field: string; old?: string; new: string } | { question: string };
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Uses only words the owner typed. Anything unclear becomes a question. */
export function propose(message: string, facts: Fact[]): Proposal {
  const m = message.trim().slice(0, 160), l = m.toLowerCase();
  const current = (field: string) => activeFacts(facts).find(f => f.field === field)?.value;
  const day = DAYS.find(d => new RegExp(`\\b${d.toLowerCase()}[a-z]*day`).test(l));
  if (/\bclosed\b/.test(l) && day) {
    if (/\bthis\b|\bnext\b/.test(l)) return { field: 'notice', old: current('notice'), new: m };
    if (!/\bevery\b/.test(l)) return { question: `Only this week, or every week? Say “closed this ${day}” or “closed every ${day}”.` };
    const hours = current('hours');
    return hours ? { field: 'hours', old: hours, new: `${hours} · Closed ${day}` } : { question: 'Please add your opening hours first.' };
  }
  if (/special|offer/.test(l)) return { field: 'notice', old: current('notice'), new: m };
  const phone = l.match(/(?:number|phone)\D*([6-9]\d{9})\b/);
  if (phone) return { field: 'phone', old: current('phone'), new: phone[1]! };
  const price = l.match(/^(.+?) is (?:now )?(?:₹|rs\.? ?)?(\d{1,6})$/);
  if (price) {
    const field = `price.${price[1]!.trim().replace(/\s+/g, '-')}`;
    const old = current(field);
    if (old) return { field, old, new: `₹${price[2]}` };
  }
  return { question: 'Try “closed every Sunday” or “bun maska is ₹45”, using the item name on your site.' };
}
