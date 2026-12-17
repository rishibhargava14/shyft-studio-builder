import { useState } from 'react';

/** Text box with a microphone where the browser supports speech. */
export function Talk({ name, onSend, busy }: { name: string; onSend: (text: string) => void; busy: boolean }) {
  const [text, setText] = useState('');
  const [note, setNote] = useState('');
  const Speech = (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition;
  const listen = () => {
    const r = new Speech();
    r.lang = 'en-IN';
    r.onresult = (e: any) => setText(e.results[0][0].transcript);
    r.onerror = () => setNote('We could not hear you. You can type instead.');
    r.onend = () => setNote(n => n === 'Listening…' ? '' : n);
    setNote('Listening…');
    r.start();
  };
  return (
    <div className="space-y-3">
      <input aria-label={name} placeholder={name} value={text} maxLength={300} onChange={e => setText(e.target.value)} />
      {Speech && <button className="alt-btn" onClick={listen}>🎤 Speak</button>}
      <p role="status">{note}</p>
      <button className="main-btn" disabled={busy || !text.trim()} onClick={() => onSend(text.trim())}>Continue</button>
    </div>
  );
}
