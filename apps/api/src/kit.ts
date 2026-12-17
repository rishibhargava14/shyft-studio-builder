import type { Express, Request } from 'express';
import PDF from 'pdfkit';
import QR from 'qrcode';
import sharp from 'sharp';
import type { Business } from './app';

const xml = (v: string) => v.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

export function kitRoutes(app: Express, slugs: Map<string, Business>) {
  const find = (req: Request) => {
    const slug = String(req.params.slug), b = slugs.get(slug);
    if (!b) return null;
    const spec = b.versions.at(-1)!.spec;
    const fact = (k: string) => spec.sections.flatMap(s => s.items).find(f => f.field === k)?.value;
    const url = `${process.env.PUBLIC_URL ?? `${req.protocol}://${req.get('host')}`}/s/${slug}`;
    return { name: spec.name, url, phone: fact('phone'), address: fact('address'), t: spec.tokens };
  };

  app.get('/api/kit/:slug/text', (req, res) => {
    const x = find(req);
    if (!x) { res.status(404).json({ error: 'Site not found' }); return; }
    const bio = [x.name, x.address, x.phone && `Call ${x.phone}`].filter(Boolean).join(' | ').slice(0, 150);
    res.json({ bio, whatsapp: `https://wa.me/?text=${encodeURIComponent(`${x.name} is now online: ${x.url}`)}` });
  });

  app.get('/api/kit/:slug/poster.pdf', async (req, res) => {
    const x = find(req);
    if (!x) { res.status(404).send('Site not found'); return; }
    const png = await QR.toBuffer(x.url, { width: 800 });
    const doc = new PDF({ size: 'A4', margin: 50 });
    res.type('pdf');
    doc.pipe(res);
    doc.fontSize(40).text(x.name, { align: 'center' });
    doc.image(png, 97, 220, { width: 400 });
    doc.fontSize(32).text('Scan to visit', 50, 660, { align: 'center' });
    doc.end();
  });

  app.get('/api/kit/:slug/card.png', async (req, res) => {
    const x = find(req);
    if (!x) { res.status(404).send('Site not found'); return; }
    const size = Math.min(80, Math.floor(1800 / x.name.length));
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="${x.t.accent}"/><g fill="${x.t.onAccent}" font-family="sans-serif" text-anchor="middle"><text x="600" y="300" font-size="${size}">${xml(x.name)}</text><text x="600" y="420" font-size="32">${xml(x.address ?? '')}</text></g></svg>`;
    res.type('png').send(await sharp(Buffer.from(svg)).png().toBuffer());
  });
}
