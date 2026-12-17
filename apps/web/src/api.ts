export interface Fact { id: string; field: string; value: string; confirmed: boolean; needsCheck?: boolean; source: { type: string } }
export interface View { facts: Fact[]; readiness: number }
export interface Conflict { field: string; options: Fact[] }

export class ApiError extends Error {
  constructor(message: string, public status = 0) { super(message); }
}

export async function api<T>(path: string, body?: unknown, method = body ? 'POST' : 'GET'): Promise<T> {
  let res: Response;
  try {
    res = await fetch('/api' + path, { method, headers: { 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  } catch {
    throw new ApiError('You seem to be offline. Check your connection and try again.');
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) throw new ApiError(data?.error ?? 'Something went wrong. Please try again.', res.status);
  return data as T;
}

const NAMES: Record<string, string> = { name: 'Business name', phone: 'Phone number', address: 'Address', hours: 'Opening hours', faculty: 'Teacher' };
export function label(field: string) {
  const [kind, ...rest] = field.split('.');
  const item = rest.join('.').replace(/-/g, ' ');
  if (kind === 'price') return `Price of ${item}`;
  if (kind === 'review') return 'Customer review';
  if (kind === 'faq') return item;
  return NAMES[field] ?? field;
}
export const SOURCE: Record<string, string> = { maps: 'From Google', photo: 'From your menu photo', voice: 'You said', answer: 'You told us', seed: 'Sample detail' };
