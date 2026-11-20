// "On your desk": 3D models of ideas from the books, which stand on a real surface and move.
//   /ar        the gallery of models
//   /ar/<id>   one model: turn it on the screen, walk through its short lesson, put it on your desk
import { useCallback, useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Icon } from '../components/Icon';
import { SiteShell } from '../components/SiteShell';
import { useDialog } from '../components/a11y/useDialog';
import { Link } from '../lib/nav';
import { detectTier } from '../three/support';
import { fontsReady } from '../three/pencil';
import { DESK, deskMeta, deskPoster, deskUsdz, loadDeskBuild } from './catalog';
import type { ArPhase, DeskPlayer } from './player';
import type { DeskMeta } from './types';
import './desk.css';

export function DeskApp({ path }: { path: string }) {
  const one = /^\/ar\/([^/]+)/.exec(path);
  if (one) return <DeskView key={one[1]} id={decodeURIComponent(one[1]!)} />;
  return <SiteShell place="ar"><DeskGallery /></SiteShell>;
}

// ------------------------------------------------------------------------------------------------- the gallery

function DeskGallery() {
  useEffect(() => { document.title = 'On your desk · Living Textbook'; return () => { document.title = 'Living Textbook'; }; }, []);
  const subjects = [...new Set(DESK.map((m) => m.subject))];
  const [subject, setSubject] = useState('');
  const shown = DESK.filter((m) => !subject || m.subject === subject);
  return (
    <div className="site-page dk-page">
      <header className="dk-head">
        <h1>On your desk<span className="marker-dot" aria-hidden="true">.</span></h1>
        <p>Models of ideas from the books. Each one moves, and each one can stand on your desk or your floor: open it on a phone or a tablet and point the camera at a flat place.</p>
      </header>
      <div className="dk-filter" role="group" aria-label="Subject">
        <button className={`dk-chip ${subject === '' ? 'on' : ''}`} aria-pressed={subject === ''} onClick={() => setSubject('')}>All</button>
        {subjects.map((s) => <button key={s} className={`dk-chip ${subject === s ? 'on' : ''}`} aria-pressed={subject === s} onClick={() => setSubject(s)}>{s}</button>)}
      </div>
      <ul className="dk-grid">
        {shown.map((m) => (
          <li key={m.id}>
            <Link to={`/ar/${m.id}`} className="dk-card">
              <span className="dk-card-pic"><img src={deskPoster(m.id)} alt="" loading="lazy" width={640} height={480} /></span>
              <span className="dk-card-tags"><span>{m.subject}</span><span>{m.level}</span></span>
              <b>{m.title}</b>
              <span className="dk-card-blurb">{m.blurb}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

// --------------------------------------------------------------------------------------------------- one model

type Kind = 'webxr' | 'quicklook' | 'none';
/** `?poster` in the address: the model alone, for taking its stored picture */
const POSTER = new URLSearchParams(location.search).has('poster');
// a handle for the script that makes the stored files (scripts/desk-store.mjs)
(window as unknown as { __deskList?: unknown }).__deskList = DESK.map(({ id, title, blurb, subject, level, posterStep }) => ({ id, title, blurb, subject, level, posterStep: posterStep ?? 0 }));
const HINT: Record<ArPhase, string> = {
  off: '', starting: 'Starting the camera…',
  finding: 'Point the camera at your desk or the floor, and move the phone slowly from side to side.',
  ready: 'Tap to put the model on the ring.',
  placed: '',
};

/** reading a step aloud with the device's own voice (it costs nothing and works without the network) */
function speak(text: string, onEnd: () => void): boolean {
  try {
    if (!('speechSynthesis' in window)) return false;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-IN'; u.rate = 0.95;
    u.onend = onEnd; u.onerror = onEnd;
    speechSynthesis.speak(u);
    return true;
  } catch { return false; }
}
const hush = () => { try { speechSynthesis.cancel(); } catch { /* no voice */ } };

function DeskView({ id }: { id: string }) {
  const meta = deskMeta(id);
  const root = useRef<HTMLDivElement>(null), host = useRef<HTMLDivElement>(null), player = useRef<DeskPlayer | null>(null), quick = useRef<HTMLAnchorElement>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'plain' | 'failed'>('loading');
  const [kind, setKind] = useState<Kind>('none');
  const [phase, setPhase] = useState<ArPhase>('off');
  const [step, setStep] = useState(POSTER ? meta?.posterStep ?? 0 : 0);
  const [values, setValues] = useState<Record<string, number>>(() => Object.fromEntries((meta?.controls ?? []).map((c) => [c.id, c.init])));
  const [auto, setAuto] = useState(() => !POSTER && !matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [voice, setVoice] = useState(false);
  const [moving, setMoving] = useState(true);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [arError, setArError] = useState('');
  const [big, setBig] = useState(false);

  useEffect(() => { if (meta) document.title = `${meta.title} · On your desk · Living Textbook`; return () => { document.title = 'Living Textbook'; }; }, [meta]);

  // the 3D code is loaded here, for a device that can draw it
  useEffect(() => {
    if (!meta || !host.current) return;
    const tier = detectTier();
    if (tier === 'plain') { setState('plain'); return; }
    let gone = false;
    (async () => {
      try {
        const [{ DeskPlayer, arKind }, build] = await Promise.all([import('./player'), loadDeskBuild(meta.id), fontsReady(['700 64px "Kalam"']).catch(() => {})]);
        if (gone || !build || !host.current) { if (!build) setState('failed'); return; }
        const p = new DeskPlayer(host.current, { meta, build, light: tier === 'light', alone: POSTER, onAr: (ph) => setPhase(ph) });
        player.current = p;
        // handles for checks and for making the stored files (the picture, the file for Apple's AR viewer)
        const w = window as unknown as { __desk?: DeskPlayer; __deskUsdz?: () => Promise<string> };
        w.__desk = p;
        w.__deskUsdz = async () => { const { deskUsdzFile } = await import('./usdz'); const b = await deskUsdzFile(meta, build); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s); };
        setState('ready');
        void arKind().then((k) => { if (!gone) setKind(k); });
      } catch (e) { console.warn('[desk] the model did not start:', e); if (!gone) setState('failed'); }
    })();
    return () => { gone = true; hush(); player.current?.dispose(); player.current = null; };
  }, [meta]);

  useEffect(() => { player.current?.setStep(step); }, [step, state]);
  useEffect(() => { player.current?.setPlaying(moving); }, [moving, state]);

  // the short lesson: each step stays for as long as it takes to read (or to hear), then the next one comes
  const stepNow = meta?.steps[step];
  useEffect(() => {
    if (!meta || !stepNow || state !== 'ready') return;
    let timer = 0, done = false;
    const next = () => { if (done) return; done = true; if (auto && step < meta.steps.length - 1) setStep(step + 1); else if (auto) setAuto(false); };
    const wait = Math.max(4500, stepNow.say.length * 75);
    if (voice && speak(stepNow.say, () => { timer = window.setTimeout(next, 700); })) { /* the voice calls next */ }
    else if (auto) timer = window.setTimeout(next, wait);
    return () => { done = true; clearTimeout(timer); };
  }, [meta, stepNow, step, auto, voice, state]);
  useEffect(() => { if (!voice) hush(); }, [voice]);

  const go = useCallback((i: number) => { if (!meta) return; setAuto(false); setStep(Math.min(meta.steps.length - 1, Math.max(0, i))); }, [meta]);
  const setValue = (cid: string, v: number) => { setValues((old) => ({ ...old, [cid]: v })); player.current?.setValue(cid, v); };

  const startAr = async () => {
    setArError('');
    if (kind === 'webxr' && root.current && player.current) {
      try { setBig(false); await player.current.startAr(root.current); }
      catch { setArError('The camera did not start. Allow the camera for this site, then try again.'); }
    } else if (kind === 'quicklook') quick.current?.click();
    else setPhoneOpen(true);
  };

  if (!meta) {
    return (
      <SiteShell place="ar">
        <div className="site-page dk-page"><div className="dk-note" role="alert"><b>That model is not here.</b><Link to="/ar" className="secondary small">See all models</Link></div></div>
      </SiteShell>
    );
  }
  const inAr = phase !== 'off';
  const last = step === meta.steps.length - 1;
  return (
    <div ref={root} className={`desk paper ${inAr ? 'in-ar' : ''} ${POSTER ? 'is-poster' : ''} ${state}`}>
      <header className="dk-top" data-ar-ui>
        {inAr
          ? <button className="round" onClick={() => player.current?.endAr()} aria-label="Leave AR"><Icon name="close" size={24} /></button>
          : <Link to="/ar" className="round" aria-label="All models"><Icon name="back" size={24} /></Link>}
        <h1 className="title-pill"><span>{meta.title}</span></h1>
        <button className="round small" onClick={() => setVoice(!voice)} aria-pressed={voice} aria-label="Read the steps aloud" title={voice ? 'Reading aloud' : 'Read aloud'}><Icon name={voice ? 'sound' : 'soundOff'} size={22} /></button>
        <button className="round small" onClick={() => setMoving(!moving)} aria-pressed={!moving} aria-label={moving ? 'Stop the motion' : 'Start the motion'} title={moving ? 'Stop the motion' : 'Start the motion'}><Icon name={moving ? 'pause' : 'play'} size={22} /></button>
      </header>

      <div ref={host} className="dk-stage" aria-hidden="true" />
      {state === 'loading' && <p className="dk-wait route-wait-line">Building the model…</p>}
      {(state === 'plain' || state === 'failed') && (
        <div className="dk-plain">
          <img src={deskPoster(meta.id)} alt={meta.blurb} />
          <p className="note-pill">{state === 'plain' ? 'This device cannot draw the 3D model. Here is a picture of it.' : 'The model did not start. Here is a picture of it.'}</p>
        </div>
      )}

      {inAr && HINT[phase] && <p className="dk-hint note-pill" role="status">{HINT[phase]}</p>}
      {inAr && phase === 'placed' && <p className="dk-hint small note-pill" aria-hidden="true">One finger turns it. Two fingers change its size.</p>}

      <section className="dk-panel" data-ar-ui aria-label="The lesson">
        <div className="dk-step" aria-live="polite">
          <span className="dk-step-n">{step + 1} of {meta.steps.length}</span>
          <h2>{stepNow?.title}</h2>
          <p>{stepNow?.say}</p>
        </div>
        {meta.controls && meta.controls.length > 0 && (
          <div className="dk-knobs">
            {meta.controls.map((c) => (
              <label key={c.id} className="dk-knob">
                <span>{c.label} <b>{fmt(values[c.id] ?? c.init, c.step)}{c.unit ? ` ${c.unit}` : ''}</b></span>
                <input type="range" min={c.min} max={c.max} step={c.step} value={values[c.id] ?? c.init} onChange={(e) => setValue(c.id, Number(e.target.value))} />
              </label>
            ))}
          </div>
        )}
        <div className="dk-actions">
          <div className="dk-steps-nav">
            <button className="round small" onClick={() => go(step - 1)} disabled={step === 0} aria-label="The step before"><Icon name="back" size={22} /></button>
            <span className="dk-dots" aria-hidden="true">{meta.steps.map((s, i) => <i key={s.id} className={i === step ? 'on' : i < step ? 'done' : ''} />)}</span>
            <button className="round small" onClick={() => (last ? go(0) : go(step + 1))} aria-label={last ? 'Start again' : 'The next step'}><Icon name={last ? 'replay' : 'next'} size={22} /></button>
          </div>
          {!inAr && state === 'ready' && (
            <button className="primary dk-ar" onClick={startAr}>
              <Icon name="camera" size={22} /> {kind === 'none' ? 'See it on your desk' : 'Put it on my desk'}
            </button>
          )}
          {inAr && phase === 'placed' && (
            <span className="dk-ar-tools">
              <button className="secondary small" onClick={() => { const p = player.current; if (!p) return; const big = p.scale < 2; p.scaleTo(big ? 3 : 1); setBig(big); }}>{big ? 'Desk size' : 'Floor size'}</button>
              <button className="secondary small" onClick={() => { setBig(false); player.current?.lift(); }}>Move it</button>
            </span>
          )}
        </div>
        {arError && <p className="dk-error" role="alert">{arError}</p>}
        {!inAr && meta.source && <p className="dk-source muted small">From {meta.source.book}, {meta.source.where}.{meta.source.url ? <> <Link to={meta.source.url} className="link">Find it in the books</Link></> : null}</p>}
      </section>

      {/* Apple's AR viewer opens from a link that holds a picture; the reader never sees this link */}
      <a ref={quick} rel="ar" href={`${deskUsdz(meta.id)}#allowsContentScaling=1`} className="dk-quick" tabIndex={-1} aria-hidden="true"><img src={deskPoster(meta.id)} alt="" /></a>
      {phoneOpen && <PhoneDialog meta={meta} onClose={() => setPhoneOpen(false)} />}
    </div>
  );
}

const fmt = (v: number, step: number) => (step >= 1 ? String(Math.round(v)) : v.toFixed(step >= 0.1 ? 1 : 2));

/** on a computer: the way to a phone or a tablet, which can put the model on a desk */
function PhoneDialog({ meta, onClose }: { meta: DeskMeta; onClose: () => void }) {
  const url = `${location.origin}/ar/${meta.id}`;
  const [svg, setSvg] = useState('');
  useEffect(() => { QRCode.toString(url, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#2d2d2d', light: '#ffffff' } }).then(setSvg).catch(() => setSvg('')); }, [url]);
  const box = useDialog<HTMLDivElement>(onClose, true);
  const touch = matchMedia('(pointer: coarse)').matches;
  return (
    <div className="modal-back" onClick={onClose}>
      <div ref={box} className="modal-card enter" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="dk-phone-title">
        <span className="tape" aria-hidden="true" />
        <h2 id="dk-phone-title">{touch ? 'This browser cannot do it' : 'Open it on a phone or a tablet'}<span className="marker-dot" aria-hidden="true">.</span></h2>
        {touch
          ? <p className="muted">This browser cannot place a model in the room. On an Android phone, open this page in Chrome. On an iPhone or an iPad, open it in Safari. You can still turn the model here with your finger.</p>
          : <>
            <p className="muted">A computer cannot place a model in the room. Scan the code with an Android phone, an iPhone or an iPad, then tap "Put it on my desk".</p>
            <div className="qr" role="img" aria-label={`QR code that opens ${url.replace(/^https?:\/\//, '')}`} dangerouslySetInnerHTML={{ __html: svg }} />
            <p className="muted small">{url.replace(/^https?:\/\//, '')}</p>
          </>}
        <div className="modal-actions"><button className="primary" onClick={onClose}>Close</button></div>
      </div>
    </div>
  );
}
