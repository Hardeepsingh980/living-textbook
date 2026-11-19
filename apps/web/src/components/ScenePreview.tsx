// A saved experience, alive: the page image with the real renderer on top, self-running through its steps, with one
// slider when asked. The homepage uses it; nothing here touches the lesson flow. The renderer is built once and only
// pauses while it is off screen, so scrolling never rebuilds it.
import { useEffect, useRef, useState } from 'react';
import type { ExperienceRecord, Scene } from '@living-book/scene';
import type { SceneRenderer } from '../render/SceneRenderer';
import { getExperience } from '../lib/api';

type Props = {
  id: string;
  slider?: string;            // the variable the slider moves; 'auto' picks the page's first adjustable one
  stepEveryMs?: number;
  className?: string;
  resolution?: number;
  play?: boolean;             // false: the lesson is drawn and stands still until this turns true (the slider still works)
  onRecord?: (rec: ExperienceRecord) => void;
  onStep?: (index: number) => void;
  children?: React.ReactNode;
};

export function ScenePreview({ id, slider, stepEveryMs = 7000, className = '', resolution = 0.6, play = true, onRecord, onStep, children }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<SceneRenderer | null>(null);
  const readyRef = useRef(false);            // the renderer finished starting: only then can it be paused or resumed
  const onRecordRef = useRef(onRecord); onRecordRef.current = onRecord;
  const onStepRef = useRef(onStep); onStepRef.current = onStep;
  const [rec, setRec] = useState<ExperienceRecord | null>(null);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [alive, setAlive] = useState(false);
  const [failed, setFailed] = useState(false);
  const [near, setNear] = useState(false);
  const nearRef = useRef(false);
  const playRef = useRef(play); playRef.current = play;
  const [value, setValue] = useState<number | null>(null);
  // the renderer (PixiJS) is fetched only when the preview comes near the screen, so the page above it loads first
  const [Renderer, setRenderer] = useState<typeof SceneRenderer | null>(null);
  useEffect(() => {
    if (!near || Renderer) return;
    let gone = false;
    import('../render/SceneRenderer').then((m) => { if (!gone) setRenderer(() => m.SceneRenderer); }).catch(() => { if (!gone) setFailed(true); });
    return () => { gone = true; };
  }, [near, Renderer]);

  // the record and its page image
  useEffect(() => {
    let cancelled = false;
    setRec(null); setImg(null); setAlive(false); setFailed(false); setValue(null);
    getExperience(id).then((r) => {
      if (cancelled) return;
      setRec(r); onRecordRef.current?.(r);
      const im = new Image(); im.crossOrigin = 'anonymous';
      im.onload = () => { if (!cancelled) setImg(im); };
      im.onerror = () => { if (!cancelled) setFailed(true); };
      im.src = r.page.imageUrl;
    }).catch(() => { if (!cancelled) setFailed(true); });
    return () => { cancelled = true; };
  }, [id]);

  /** Run while the preview is near the screen and allowed to move; stand still otherwise. */
  const sync = () => {
    const r = rendererRef.current; if (!r || !readyRef.current) return;
    if (nearRef.current && playRef.current) r.resume(); else r.pause();
  };

  // build only once the preview is near the viewport; afterwards just pause and resume it
  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setNear(true); nearRef.current = true; return; }
    const io = new IntersectionObserver((es) => {
      const n = es.some((e) => e.isIntersecting);
      nearRef.current = n; if (n) setNear(true);
      sync();
    }, { rootMargin: '900px' }); // built while the reader is still above it, so the scroll down never waits for it
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sliderVar = (scene: Scene) => (slider === 'auto' ? scene.vars.find((v) => v.role === 'param') : slider ? scene.vars.find((v) => v.id === slider) : undefined);

  useEffect(() => {
    if (!rec || !img || !near || !Renderer) return;
    const canvas = canvasRef.current; if (!canvas) return;
    const scene: Scene = rec.scene;
    const r = new Renderer({ scene, pageImage: img, assetUrls: Object.fromEntries(rec.assets.map((a) => [a.id, a.url])), resolution, maxFps: 30 });
    rendererRef.current = r; readyRef.current = false;
    let cancelled = false;
    let stepTimer: number | undefined, waitTimer: number | undefined, replayTimer: number | undefined, settleTimer: number | undefined;
    const timeVar = scene.vars.find((v) => v.role === 'time');
    const sv = sliderVar(scene);
    const start = () => {
      if (cancelled) return;
      readyRef.current = true;
      r.runtime.resetTime();
      if (scene.steps.length) r.runtime.goToStep(0, true);
      onStepRef.current?.(0);
      if (timeVar && playRef.current) r.runtime.setPlaying(true);
      if (sv) setValue(r.runtime.getVar(sv.id) ?? null);
      setAlive(true);
      // the lesson's steps one after another, then from the top; the simulation keeps running throughout
      if (scene.steps.length > 1) {
        let i = 0;
        stepTimer = window.setInterval(() => { if (cancelled || r.paused) return; i = (i + 1) % scene.steps.length; r.runtime.goToStep(i, true); onStepRef.current?.(i); if (timeVar) r.runtime.setPlaying(true); }, stepEveryMs);
      }
      // standing still: let the notes finish standing up, then stop the clock
      if (!playRef.current && nearRef.current) settleTimer = window.setTimeout(sync, 900); else sync();
    };
    r.init(canvas).then(() => {
      if (cancelled) { r.destroy(); return; }
      r.runtime.on((e) => {
        // the simulation reached the end of its time range: breathe, then run again
        if (e.type === 'play' && !e.playing && timeVar && (r.runtime.getVar(timeVar.id) ?? 0) >= timeVar.max) {
          replayTimer = window.setTimeout(() => { if (!cancelled && playRef.current) { r.runtime.resetTime(); r.runtime.setPlaying(true); } }, 1200);
        }
      });
      if (r.pendingAssets <= 0) start();
      else waitTimer = window.setInterval(() => { if (r.pendingAssets <= 0 || cancelled) { clearInterval(waitTimer); start(); } }, 150);
    }).catch(() => { if (!cancelled) setFailed(true); });
    return () => {
      cancelled = true; readyRef.current = false;
      if (stepTimer) clearInterval(stepTimer); if (waitTimer) clearInterval(waitTimer); if (replayTimer) clearTimeout(replayTimer); if (settleTimer) clearTimeout(settleTimer);
      r.destroy(); if (rendererRef.current === r) rendererRef.current = null;
      setAlive(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rec, img, near, Renderer]);

  // the reader (or the motion setting) starts or stops the lesson
  useEffect(() => {
    const r = rendererRef.current; if (!r || !readyRef.current) return;
    if (play) { const timeVar = r.scene.vars.find((v) => v.role === 'time'); if (timeVar) { if ((r.runtime.getVar(timeVar.id) ?? 0) >= timeVar.max) r.runtime.resetTime(); r.runtime.setPlaying(true); } }
    sync();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play]);

  const sv = rec ? sliderVar(rec.scene) : undefined;
  const shown = (v: number) => (Math.abs(v) >= 100 ? Math.round(v) : Math.round(v * 10) / 10);
  const trailRef = useRef<number | undefined>(undefined);
  useEffect(() => () => { if (trailRef.current) clearTimeout(trailRef.current); }, []);
  const move = (v: number) => {
    setValue(v);
    const r = rendererRef.current; if (!r || !sv) return;
    r.runtime.setVar(sv.id, v);
    if (readyRef.current && r.paused) {
      // standing still: draw this one change (the renderer skips frames that come too close together, so the last
      // position of the slider is drawn once more a moment later)
      const draw = () => { if (rendererRef.current === r && readyRef.current && r.paused) r.app.ticker.update(); };
      draw();
      if (trailRef.current) clearTimeout(trailRef.current);
      trailRef.current = window.setTimeout(draw, 70);
    }
  };
  return (
    <div ref={wrapRef} className={`scene-preview ${alive ? 'alive' : ''} ${failed ? 'failed' : ''} ${className}`} style={{ aspectRatio: rec ? `${rec.page.w} / ${rec.page.h}` : '10 / 13' }}>
      {rec && <img className="scene-preview-page" src={rec.page.imageUrl} alt="" draggable={false} />}
      <canvas ref={canvasRef} className="scene-preview-canvas" aria-hidden="true" />
      {children}
      {sv && value !== null && (
        <label className="scene-preview-slider" onPointerDown={(e) => e.stopPropagation()}>
          <span className="scene-preview-slider-label">{sv.label || sv.id}: {shown(value)}{sv.unit ? ` ${sv.unit}` : ''}</span>
          <input type="range" min={sv.min} max={sv.max} step={(sv.max - sv.min) / 100} value={value} aria-label={sv.label || sv.id}
            onChange={(e) => move(Number(e.target.value))} />
        </label>
      )}
    </div>
  );
}
