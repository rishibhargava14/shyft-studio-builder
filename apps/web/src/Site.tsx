import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { api, Fact, label, SOURCE } from './api';
import { Talk } from './Talk';

function Kit({ url }: { url: string }) {
  const base = url.replace('/s/', '/api/kit/');
  const [text, setText] = useState<{ bio: string; whatsapp: string }>();
  useEffect(() => { api<{ bio: string; whatsapp: string }>(base.slice(4) + '/text').then(setText).catch(() => {}); }, [base]);
  return <section className="card">
    <h2 className="font-semibold">Share your site</h2>
    <a className="btn alt-btn block text-center" href={`${base}/poster.pdf`} target="_blank" rel="noreferrer">Print QR poster</a>
    <a className="btn alt-btn block text-center" href={`${base}/card.png`} download="share-card.png">Save share picture</a>
    {text && <><a className="btn alt-btn block text-center" href={text.whatsapp} target="_blank" rel="noreferrer">Send on WhatsApp</a>
      <p>For your Instagram bio:</p><p className="select-all break-words">{text.bio}</p></>}
    <p><b>To update your site:</b> tell us what changed, check the preview, tap Apply.</p>
  </section>;
}

interface Section { id: string; items: Fact[]; copy?: string }
interface State { url: string | null; versions: { n: number; label: string }[]; changed?: string[] }

export function Site({ id }: { id: string }) {
  const [sections, setSections] = useState<Section[]>([]);
  const [done, setDone] = useState(false);
  const [checking, setChecking] = useState(false);
  const [site, setSite] = useState<State>();
  const [pending, setPending] = useState<{ patchId: string; preview: string }>();
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const run = async (work: () => Promise<void>) => {
    setBusy(true); setNote('');
    try { await work(); } catch (e) { setNote((e as Error).message); } finally { setBusy(false); }
  };

  useEffect(() => {
    let source: EventSource | undefined;
    let gone = false;
    run(async () => {
      const s = await api<State>(`/business/${id}/site`);
      if (gone) return;
      if (s.url) { setSite(s); return; }
      source = new EventSource(`/api/business/${id}/stream`);
      source.onmessage = e => {
        const d = JSON.parse(e.data);
        if (d.section) setSections(list => [...list.filter(x => x.id !== d.section.id), d.section]);
        else { setDone(!!d.done); setNote(d.error ?? ''); source!.close(); }
      };
      source.onerror = () => { setNote('We lost the connection.'); source!.close(); };
    });
    return () => { gone = true; source?.close(); };
  }, [id]);

  const facts = [...new Map(sections.flatMap(s => s.items).map(f => [f.id, f])).values()];
  const status = <p role="status" className="font-semibold">{note}</p>;

  if (site?.url) return <>
    <h1 className="text-3xl font-bold">Your site is live</h1>
    <a className="btn main-btn" href={site.url} target="_blank" rel="noreferrer">Open your site</a>
    <Kit url={site.url} />
    <h2 className="font-semibold">Tell us what changed</h2>
    <Talk name="Closed every Sunday" busy={busy} onSend={message => run(async () => {
      setPending(undefined);
      const r = await api<{ question?: string; patchId: string; preview: string }>('/update', { businessId: id, message });
      if (r.question) setNote(r.question); else setPending(r);
    })} />
    {pending && <div className="card">
      <p>{pending.preview}</p>
      <button className="main-btn" disabled={busy} onClick={() => run(async () => {
        const r = await api<State>(`/update/${pending.patchId}/apply`, {});
        setSite(r); setPending(undefined); setNote('Done. Your site is updated.');
      })}>Apply</button>
      <button className="alt-btn" onClick={() => setPending(undefined)}>Cancel</button>
    </div>}
    {status}
    <h2 className="font-semibold">Earlier versions</h2>
    {site.versions.map((v, i) => <div key={v.n} className="card">
      <p>{v.n}. {v.label}</p>
      {i > 0 && <button className="alt-btn" disabled={busy} onClick={() => run(async () => setSite(await api<State>(`/business/${id}/rollback/${v.n}`, {})))}>Go back to this</button>}
    </div>)}
  </>;

  if (checking) return <>
    <h1 className="text-3xl font-bold">Check your facts</h1>
    <ul className="card">{facts.map(f => <li key={f.id}><span className="capitalize">{label(f.field)}</span>: <b>{f.value}</b></li>)}</ul>
    <button className="main-btn" disabled={busy} onClick={() => run(async () => setSite(await api<State>(`/business/${id}/publish`, { approved: true })))}>All correct, publish</button>
    <button className="alt-btn" onClick={() => setChecking(false)}>Back</button>
    {status}
  </>;

  return <>
    <h1 className="text-3xl font-bold">{done ? 'Your site' : 'Putting your site together…'}</h1>
    {sections.map(s => <motion.section key={s.id} className="card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      {s.copy && <><p className="text-xl">{s.copy}</p><p className="text-slate-600">Written for you</p></>}
      {s.items.map(f => <details key={f.id}>
        <summary className="min-h-11">{f.value} <span className="text-slate-600">({SOURCE[f.source.type]})</span></summary>
        <p>Why this text? It is your {label(f.field).toLowerCase()}, which you confirmed.</p>
      </details>)}
    </motion.section>)}
    {status}
    {!done && note && <button className="alt-btn" onClick={() => location.reload()}>Try again</button>}
    {done && <button className="main-btn" onClick={() => setChecking(true)}>Check your facts</button>}
  </>;
}
