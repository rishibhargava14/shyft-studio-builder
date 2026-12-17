export interface Tokens { bg: string; ink: string; accent: string; onAccent: string; font: string; head: string; radius: number; space: number }
const sans = 'system-ui, sans-serif', serif = 'Georgia, serif', round = '"Trebuchet MS", system-ui, sans-serif';

export const TOKENS = {
  warm: { bg: '#fff8ef', ink: '#2b1d14', accent: '#9a3b12', onAccent: '#ffffff', font: sans, head: serif, radius: 14, space: 56 },
  premium: { bg: '#f7f5f8', ink: '#221b26', accent: '#5b2a6e', onAccent: '#ffffff', font: sans, head: serif, radius: 2, space: 72 },
  playful: { bg: '#fffdf2', ink: '#1f2430', accent: '#8a1f5c', onAccent: '#ffffff', font: round, head: round, radius: 24, space: 48 },
  clean: { bg: '#ffffff', ink: '#14213d', accent: '#1d4ed8', onAccent: '#ffffff', font: sans, head: sans, radius: 6, space: 56 },
} satisfies Record<string, Tokens>;

const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
export const contrast = (a: string, b: string) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
};
