import type { AddressInfo } from 'node:net';
import { afterAll, describe, expect, it } from 'vitest';
import { createApp } from './app';
import { MockProvider } from './providers/mock';

const server = createApp(new MockProvider()).listen(0);
const url = () => `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
const call = async (path: string, body?: unknown, method = body ? 'POST' : 'GET') => {
  const r = await fetch(url() + path, { method, headers: { 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  return { status: r.status, data: await r.json() as any };
};
const start = async (key: string) => {
  const { businessId } = (await call('/api/session', {})).data;
  await call('/api/intake/maps', { businessId, url: `https://maps.example/${key}` });
  await call('/api/intake/photo', { businessId, sample: key });
  return businessId as string;
};

describe('intake', () => {
  afterAll(() => { server.close(); });
  it('asks about disagreeing hours and records the choice', async () => {
    const id = await start('cafe');
    const [c] = (await call(`/api/business/${id}/conflicts`)).data;
    expect(c.field).toBe('hours');
    await call(`/api/business/${id}/conflicts/resolve`, { field: 'hours', factId: c.options[1].id });
    expect((await call(`/api/business/${id}/conflicts`)).data).toEqual([]);
  });
  it('invents nothing for a sparse business', async () => {
    const id = await start('sparse-adversarial');
    const fields = (await call(`/api/business/${id}/facts`)).data.facts.map((f: any) => f.field);
    expect(fields.sort()).toEqual(['address', 'name']);
  });
  it('confirms, answers and skips', async () => {
    const id = await start('salon');
    const fact = (await call(`/api/business/${id}/facts`)).data.facts.find((f: any) => f.field === 'name');
    expect((await call(`/api/facts/${fact.id}`, { businessId: id }, 'PATCH')).data.readiness).toBeGreaterThan(0);
    const after = await call(`/api/business/${id}/answer`, { field: 'phone', value: '9800000009' });
    expect(after.data.facts.filter((f: any) => f.field === 'phone')).toHaveLength(1);
    await call(`/api/business/${id}/answer`, { field: 'address', skip: true });
    expect((await call(`/api/business/${id}/next-question`)).data.field).not.toBe('address');
  });
  it('rejects bad input and unknown sessions', async () => {
    expect((await call('/api/intake/voice', { businessId: 'x', text: '' })).status).toBe(400);
    expect((await call('/api/business/nope/facts')).status).toBe(404);
  });
});
