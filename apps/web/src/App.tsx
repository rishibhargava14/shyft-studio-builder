import { motion, MotionConfig } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
import { api, ApiError, Conflict, Fact, label, SOURCE, View } from './api';
import { Site } from './Site';
import { Talk } from './Talk';

const KEY = 'shyft-session';
const TYPES = [['cafe', 'Café'], ['salon', 'Salon'], ['coaching', 'Coaching class'], ['clinic', 'Clinic'], ['kirana', 'Kirana shop']];
const SAMPLES = ['cafe', 'salon', 'coaching'];
interface Question { field: string | null; question: string | null; readiness: number }

const saved = () => { try { return localStorage.getItem(KEY) ?? ''; } catch { return ''; } };
const remember = (id: string) => { try { id ? localStorage.setItem(KEY, id) : localStorage.removeItem(KEY); } catch { /* private mode */ } };

export function App() {
  const [id, setId] = useState(saved);
  const [view, setView] = useState<View>();
  const [conflicts, setConflicts] = useState<Conflict[]>([]);
  const [question, setQuestion] = useState<Question>();
  const [editing, setEditing] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const [online, setOnline] = useState(() => navigator.onLine);
  useEffect(() => {
    const check = () => setOnline(navigator.onLine);
    addEventListener('online', check); addEventListener('offline', check);
    return () => { removeEventListener('online', check); removeEventListener('offline', check); };
  }, []);
  const reset = () => { remember(''); setId(''); setView(undefined); setConflicts([]); setQuestion(undefined); setError(''); };

  /** The server is the source of truth, so a reopened tab lands on the right screen. */
  const load = useCallback(async (business: string) => {
    const [v, c, q] = await Promise.all([
      api<View>(`/business/${business}/facts`),
      api<Conflict[]>(`/business/${business}/conflicts`),
      api<Question>(`/business/${business}/next-question`),
    ]);
    setView(v); setConflicts(c); setQuestion(q);
  }, []);

  const run = async (work: () => Promise<unknown>) => {
    setBusy(true); setError('');
    try { await work(); }
    catch (e) {
      if (e instanceof ApiError && e.status === 404 && /session/.test(e.message)) reset();
      setError((e as Error).message);
    } finally { setBusy(false); }
  };

  useEffect(() => { if (id) run(() => load(id)); }, []);

  const start = (type: string) => run(async () => {
    const { businessId } = await api<{ businessId: string }>('/session', { archetype: type });
    remember(businessId); setId(businessId); await load(businessId);
  });
  const send = (path: string, body: unknown, method = 'POST') => run(async () => {
    await api(path, body, method); setEditing(''); await load(id);
  });
  const intake = (kind: string, body: object) => run(async () => {
    const r = await api<{ found: number }>(`/intake/${kind}`, { businessId: id, ...body });
    await load(id);
    if (!r.found) setError('We could not find any details there. Try a sample, or just talk to us.');
  });

  const unchecked = view?.facts.filter(f => !f.confirmed) ?? [];
  let screen = 'type';
  if (id) screen = !view ? 'loading' : !view.facts.length ? 'welcome' : conflicts.length ? 'conflict' : unchecked.length ? 'facts' : question?.field ? 'question' : 'done';

  const card = (f: Fact) => (
    <li key={f.id} className={`card ${f.needsCheck ? 'border-amber-600 border-2' : ''}`}>
      {f.needsCheck && <p className="font-semibold text-amber-800">Please check this</p>}
      <p className="capitalize text-slate-600">{label(f.field)}</p>
      {editing === f.id
        ? <Talk name={label(f.field)} busy={busy} onSend={value => send(`/facts/${f.id}`, { businessId: id, value }, 'PATCH')} />
        : <>
            <p className="text-2xl font-semibold break-words">{f.value}</p>
            <p className="text-slate-600">{SOURCE[f.source.type] ?? 'Saved detail'}</p>
            <div className="flex gap-3">
              <button className="main-btn" disabled={busy} onClick={() => send(`/facts/${f.id}`, { businessId: id }, 'PATCH')}>✅ Yes</button>
              <button className="alt-btn" onClick={() => setEditing(f.id)}>✏️ Change</button>
            </div>
          </>}
    </li>
  );

  return (
    <MotionConfig reducedMotion="user">
      <main className="mx-auto max-w-md space-y-4 p-5">
        {!online && <p role="status" className="card border-amber-600">You are offline. Your answers so far are saved.</p>}
        {error && <div role="alert" className="card border-red-700 text-red-800">
          <p>{error}</p>
          {id && <button className="alt-btn" onClick={() => run(() => load(id))}>Try again</button>}
        </div>}
        <motion.div key={screen} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
          {screen === 'type' && <>
            <h1 className="text-3xl font-bold">What kind of business do you run?</h1>
            {TYPES.map(([value, text]) => <button key={value} className="alt-btn" disabled={busy} onClick={() => start(value!)}>{text}</button>)}
          </>}
          {screen === 'loading' && <p role="status">Loading your details…</p>}
          {screen === 'welcome' && <>
            <h1 className="text-3xl font-bold">How should we find your details?</h1>
            <section className="card"><h2 className="font-semibold">Paste your Google Maps link</h2>
              <Talk name="Maps link" busy={busy} onSend={url => intake('maps', { url })} /></section>
            <section className="card"><h2 className="font-semibold">Just talk to us</h2>
              <Talk name="Tell us your name, number and hours" busy={busy} onSend={text => intake('voice', { text })} /></section>
            <section className="card"><h2 className="font-semibold">Try a sample business</h2>
              {SAMPLES.map(s => <button key={s} className="alt-btn capitalize" disabled={busy}
                onClick={() => run(async () => {
                  await api('/intake/maps', { businessId: id, url: `https://maps.example/${s}` });
                  await api('/intake/photo', { businessId: id, sample: s });
                  await load(id);
                })}>{s}</button>)}
            </section>
          </>}
          {screen === 'conflict' && <>
            <h1 className="text-3xl font-bold">Which {label(conflicts[0]!.field).toLowerCase()} is right?</h1>
            {conflicts[0]!.options.map(o => <button key={o.id} className="alt-btn" disabled={busy}
              onClick={() => send(`/business/${id}/conflicts/resolve`, { field: o.field, factId: o.id })}>
              <span className="block text-2xl font-semibold">{o.value}</span>{SOURCE[o.source.type]}
            </button>)}
          </>}
          {screen === 'facts' && <>
            <h1 className="text-3xl font-bold">We found this about you</h1>
            <ul className="space-y-4">{unchecked.map(card)}</ul>
          </>}
          {screen === 'question' && <>
            <p>Your site is {question!.readiness}% ready</p>
            <progress className="w-full" max={100} value={question!.readiness} />
            <h1 className="text-3xl font-bold">{question!.question}</h1>
            <Talk key={question!.field} name="Your answer" busy={busy} onSend={value => send(`/business/${id}/answer`, { field: question!.field, value })} />
            <button className="alt-btn" disabled={busy} onClick={() => send(`/business/${id}/answer`, { field: question!.field, skip: true })}>Skip</button>
          </>}
          {screen === 'done' && (view!.facts.some(f => f.field === 'name')
            ? <Site id={id} />
            : <p>We still need your business name. Start over to add it.</p>)}
        </motion.div>
        {id && <button className="underline" onClick={reset}>Start over</button>}
      </main>
    </MotionConfig>
  );
}
