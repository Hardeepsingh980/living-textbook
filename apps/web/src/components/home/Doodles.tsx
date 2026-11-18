// Small things drawn by hand: every stroke here is an SVG path that the stylesheet can draw line by line
// (pathLength is 1, so a dash offset from 1 to 0 draws it whatever its real length).
import type { ReactNode } from 'react';

/** A marker stroke under the word that matters. */
export function MarkerUnderline() {
  return (
    <svg className="hm-underline" viewBox="0 0 200 24" preserveAspectRatio="none" aria-hidden="true">
      <path pathLength={1} d="M4 16 C 40 8, 90 6, 196 12" />
      <path pathLength={1} d="M10 20 C 60 14, 120 16, 180 18" />
    </svg>
  );
}

/** A loop of marker around a choice, the way a pupil circles the right answer. */
export function MarkerRing() {
  return (
    <svg className="hm-ring" viewBox="0 0 120 48" preserveAspectRatio="none" aria-hidden="true">
      <path pathLength={1} d="M 14 30 C 4 14, 34 4, 64 4 C 96 4, 118 12, 114 26 C 110 40, 80 45, 54 44 C 28 43, 6 38, 9 24 C 11 15, 22 9, 36 7" />
    </svg>
  );
}

/** A tick, as a teacher marks a right answer. */
export function Tick({ className = '' }: { className?: string }) {
  return <svg className={`hm-tick ${className}`} viewBox="0 0 24 24" aria-hidden="true"><path pathLength={1} d="M4 13 C 6 15, 8 17, 9.5 19 C 12 13, 16 8, 21 4" /></svg>;
}

/** A cross for a wrong answer. */
export function Cross({ className = '' }: { className?: string }) {
  return <svg className={`hm-cross ${className}`} viewBox="0 0 24 24" aria-hidden="true"><path pathLength={1} d="M5 5 C 9 9, 14 14, 19 19" /><path pathLength={1} d="M19 5 C 15 9, 10 14, 5 19" /></svg>;
}

/** A dashed pencil arrow with a short note beside it. */
export function ArrowNote({ className = '', children }: { className?: string; children: ReactNode }) {
  return (
    <span className={`hm-arrow-note ${className}`} aria-hidden="true">
      <span>{children}</span>
      <svg viewBox="0 0 120 70" fill="none"><path d="M6 58 C 30 56, 70 48, 108 14" strokeDasharray="7 7" /><path d="M94 12 L 110 12 L 106 28" /></svg>
    </span>
  );
}

/** The corners a camera draws around the page it has found. */
export function Finder() {
  return (
    <svg className="hm-finder" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      {['M2 22 L2 2 L22 2', 'M78 2 L98 2 L98 22', 'M98 78 L98 98 L78 98', 'M22 98 L2 98 L2 78'].map((d) => (
        <g key={d}><path className="under" pathLength={1} d={d} /><path className="over" pathLength={1} d={d} /></g>
      ))}
    </svg>
  );
}

/** Voice, as a line: quiet, loud, quiet. */
export function SoundWave({ className = '' }: { className?: string }) {
  return (
    <svg className={`hm-wave ${className}`} viewBox="0 0 120 32" aria-hidden="true">
      <path pathLength={1} d="M2 16 h10 c 3 0, 3 -8, 6 -8 s 3 16, 6 16 s 3 -22, 6 -22 s 3 26, 6 26 s 3 -20, 6 -20 s 3 14, 6 14 s 3 -10, 6 -10 s 3 6, 6 6 h 12 c 3 0, 3 -5, 6 -5 s 3 8, 6 8 s 3 -5, 6 -5 h 10" />
    </svg>
  );
}

/** Scribbles in the margins of the hero. */
export function Scribbles() {
  return (
    <div className="hm-scribbles" aria-hidden="true">
      <svg className="hm-scribble star" viewBox="0 0 40 40"><path d="M20 3 c 2 9 7 14 16 17 c -9 3 -14 8 -16 17 c -2 -9 -7 -14 -16 -17 c 9 -3 14 -8 16 -17 z" /></svg>
      <svg className="hm-scribble star small" viewBox="0 0 40 40"><path d="M20 3 c 2 9 7 14 16 17 c -9 3 -14 8 -16 17 c -2 -9 -7 -14 -16 -17 c 9 -3 14 -8 16 -17 z" /></svg>
    </div>
  );
}
