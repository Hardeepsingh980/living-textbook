// The homepage's short clips. A clip loads when it is near, plays only while it is on screen, and always has a
// button that stops it. When the reader asked for less motion it does not start by itself: the poster is shown
// and the same button starts it.
import { useEffect, useRef, useState } from 'react';
import { Icon } from '../Icon';
import { useMotionOK, playFilm, filmsAtOnce } from './motion';

type ClipProps = {
  src: string; poster: string; label: string; className?: string;
  eager?: boolean;      // the hero's clip: fetched at once
  delay?: number;       // clips that start together are spread out, so their decoders do not all spin up in one frame
  active?: boolean;     // false: stay on the poster (a photo that is not on top of its pile)
  loop?: boolean;
  onEnded?: () => void;
};

/** A muted clip with a pause button. Returns the video and its button side by side: the parent places them. */
export function LoopClip({ src, poster, label, className = '', eager = false, delay = 0, active = true, loop = true, onEnded }: ClipProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const motionOK = useMotionOK();
  const [stopped, setStopped] = useState(false);   // the reader pressed pause
  const [started, setStarted] = useState(false);   // the reader pressed play although motion is reduced
  const [playing, setPlaying] = useState(false);
  const wanted = active && !stopped && (motionOK || started);
  const wantedRef = useRef(wanted); wantedRef.current = wanted;

  useEffect(() => {
    const v = ref.current; if (!v) return;
    if (!wanted) { v.pause(); return; }
    if (typeof IntersectionObserver === 'undefined') { v.play().catch(() => {}); return; }
    let timer: number | undefined;
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.intersectionRatio >= 0.5) { if (v.preload !== 'auto') v.preload = 'auto'; timer = window.setTimeout(() => { if (wantedRef.current) playFilm(v, filmsAtOnce()); }, delay); }
      else { if (timer) clearTimeout(timer); v.pause(); }
    }), { threshold: [0, 0.5] });
    io.observe(v);
    return () => { io.disconnect(); if (timer) clearTimeout(timer); };
  }, [wanted, delay]);

  const toggle = () => {
    const v = ref.current; if (!v) return;
    if (v.paused) { setStopped(false); setStarted(true); playFilm(v, filmsAtOnce()); } else { setStopped(true); v.pause(); }
  };
  return (
    <>
      <video ref={ref} className={`clip ${className}`} src={src} poster={poster} muted loop={loop} playsInline preload={eager ? 'auto' : 'none'} aria-label={label}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={onEnded} />
      {active && (
        <button type="button" className="hm-clip-toggle" onClick={toggle} aria-label={playing ? 'Pause this clip' : 'Play this clip'}>
          <Icon name={playing ? 'pause' : 'play'} size={18} />
        </button>
      )}
    </>
  );
}

/** A clip whose sound is off until the reader asks for it. */
export function SoundClip({ src, poster, label }: { src: string; poster: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const motionOK = useMotionOK();
  const [sound, setSound] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const wanted = !stopped && (motionOK || started);
  const wantedRef = useRef(wanted); wantedRef.current = wanted;

  useEffect(() => {
    const v = ref.current; if (!v) return;
    if (!wanted) { v.pause(); return; }
    if (typeof IntersectionObserver === 'undefined') { v.play().catch(() => {}); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.intersectionRatio >= 0.5) { v.preload = 'auto'; if (wantedRef.current) playFilm(v, filmsAtOnce()); } else v.pause();
    }), { threshold: [0, 0.5] });
    io.observe(v);
    return () => io.disconnect();
  }, [wanted]);

  const toggle = () => {
    const v = ref.current; if (!v) return;
    if (v.paused) { setStopped(false); setStarted(true); playFilm(v, filmsAtOnce()); } else { setStopped(true); v.pause(); }
  };
  const toggleSound = () => {
    const v = ref.current; if (!v) return;
    const on = !sound; setSound(on); v.muted = !on;
    if (on) { setStopped(false); setStarted(true); playFilm(v, filmsAtOnce()); }
  };
  return (
    <div className="hm-sound-clip">
      <video ref={ref} className="clip" src={src} poster={poster} muted={!sound} loop playsInline preload="none" aria-label={label}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <button type="button" className="hm-clip-toggle" onClick={toggle} aria-label={playing ? 'Pause this video' : 'Play this video'}>
        <Icon name={playing ? 'pause' : 'play'} size={18} />
      </button>
      <button type="button" className={`hm-sound-toggle ${sound ? 'is-on' : ''}`} onClick={toggleSound} aria-pressed={sound}>
        <Icon name={sound ? 'sound' : 'soundOff'} size={20} /> {sound ? 'Sound on' : 'Hear the tutor'}
      </button>
    </div>
  );
}
