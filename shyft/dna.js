/**
 * Design DNA Engine: deterministically pairs typography, surface palette,
 * corner radius, hero composition, and section order from vibe + business name.
 * Owners can cycle looks with 1 tap without touching CSS or layout settings.
 */
const V = {
  warm: {
    bg: '#fbf6ee', card: '#fffdf9', ink: '#2c1e16', mut: '#6c584c',
    line: '#eadcc6', r: '18px',
    fonts: [['Fraunces', 'Nunito Sans'], ['Young Serif', 'Karla'], ['Lora', 'Mulish']]
  },
  modern: {
    bg: '#f8fafc', card: '#ffffff', ink: '#0f172a', mut: '#475569',
    line: '#e2e8f0', r: '10px',
    fonts: [['Manrope', 'Inter'], ['Outfit', 'DM Sans'], ['Sora', 'Figtree']]
  },
  bold: {
    bg: '#12101b', card: '#1b1829', ink: '#f8f7ff', mut: '#a8a2c4',
    line: '#2e2942', r: '4px',
    fonts: [['Bricolage Grotesque', 'Work Sans'], ['Archivo Black', 'Archivo'], ['Unbounded', 'Rubik']]
  }
};

const hash = s => [...String(s || '')].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

module.exports = (p, pal) => {
  const vibe = V[p.vibe] ? p.vibe : 'warm';
  const v = V[vibe];
  const n = (hash((p.name || '') + (p.industry || '')) + (+p.look || 0)) >>> 0;
  const [head, body] = v.fonts[n % 3];
  const base = (n >>> 2) % 2 ? (pal.acc2 || pal.acc) : pal.acc;
  const auto = vibe === 'bold'
    ? `color-mix(in srgb,${base} 62%,#fff)`
    : `color-mix(in srgb,${base} 78%,#1a1a1a)`;
  const hero = ['split', 'flip', 'poster'][(n >>> 3) % 3];
  const storyFirst = !!((n >>> 5) % 2);
  return {
    vibe, ...v, head, body, auto, hero, storyFirst,
    label: `${head} + ${body} · ${hero[0].toUpperCase() + hero.slice(1)}`
  };
};
