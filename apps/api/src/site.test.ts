import type { AddressInfo } from 'node:net';
import { afterAll, expect, it } from 'vitest';
import { createApp } from './app';
import { MockProvider } from './providers/mock';

const server = createApp(new MockProvider()).listen(0);
afterAll(() => { server.close(); });
const call = async (path: string, body?: unknown, method = body ? 'POST' : 'GET') => {
  const r = await fetch(`http://127.0.0.1:${(server.address() as AddressInfo).port}${path}`, { method, headers: { 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const text = await r.text();
  return { status: r.status, text, data: r.headers.get('content-type')?.includes('json') ? JSON.parse(text) : null };
};

it('publishes, updates only dependent sections and rolls back', async () => {
  const businessId = (await call('/api/session', {})).data.businessId;
  await call('/api/intake/photo', { businessId, sample: 'cafe' });
  for (const [field, value] of [['name', 'Katta'], ['phone', '9800000001']]) await call(`/api/business/${businessId}/answer`, { field, value });
  for (const f of (await call(`/api/business/${businessId}/facts`)).data.facts) await call(`/api/facts/${f.id}`, { businessId }, 'PATCH');
  const { url } = (await call(`/api/business/${businessId}/publish`, { approved: true })).data;
  const { patchId } = (await call('/api/update', { businessId, message: 'bun maska is ₹45' })).data;
  expect((await call(`/api/update/${patchId}/apply`, {})).data.changed).toEqual(['offerings']);
  expect((await call(url)).text).toContain('₹45');
  const kit = url.replace('/s/', '/api/kit/');
  expect((await call(`${kit}/text`)).data.bio.length).toBeLessThanOrEqual(150);
  expect((await call(`${kit}/poster.pdf`)).text.startsWith('%PDF')).toBe(true);
  expect((await call(`${kit}/card.png`)).text).toContain('PNG');
  expect((await call('/studio')).text).toContain('Changed sections: offerings');
  await call(`/api/business/${businessId}/rollback/1`, {});
  expect((await call(url)).text).toContain('₹40');
  expect((await call('/api/update', { businessId, message: 'change my price' })).data.question).toBeTruthy();
});
