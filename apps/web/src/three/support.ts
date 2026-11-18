// Can this device show 3D, and how much of it? No three.js in this file: a screen asks these questions before it
// decides to load the 3D code at all.
//
// Three steps: 'full' (everything), 'light' (fewer pixels, smaller pictures, no extras) and 'plain' (no 3D: the screen
// shows its plain version). A device starts on the step its hardware suggests and steps down by itself when frames
// take too long (FrameGovernor); the step it ended on is remembered, so the next visit starts there.

export type Tier = 'full' | 'light' | 'plain';
export type GlSupport = { ok: boolean; software: boolean; renderer: string; maxTexture: number };

let probed: GlSupport | null = null;
/** Is WebGL 2 here, and is it a real graphics chip? Asked once; the test canvas is thrown away. */
export function glSupport(): GlSupport {
  if (probed) return probed;
  probed = { ok: false, software: false, renderer: '', maxTexture: 0 };
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false });
    if (gl) {
      const info = gl.getExtension('WEBGL_debug_renderer_info');
      const renderer = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER) || '');
      probed = { ok: true, renderer, software: /swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer), maxTexture: Number(gl.getParameter(gl.MAX_TEXTURE_SIZE)) || 0 };
      gl.getExtension('WEBGL_lose_context')?.loseContext(); // give the context back at once
    }
  } catch { /* no WebGL: plain */ }
  return probed;
}

const TIER_KEY = 'lb.3d.tier';
const ORDER: Tier[] = ['plain', 'light', 'full'];
const lower = (a: Tier, b: Tier): Tier => (ORDER.indexOf(a) <= ORDER.indexOf(b) ? a : b);

/** `?3d=full|light|plain` in the address picks a step by hand (for testing and for proof screenshots). */
export function forcedTier(): Tier | null {
  try { const t = new URLSearchParams(location.search).get('3d'); return t === 'full' || t === 'light' || t === 'plain' ? t : null; } catch { return null; }
}
export function rememberedTier(): Tier | null {
  try { const t = localStorage.getItem(TIER_KEY); return t === 'full' || t === 'light' || t === 'plain' ? t : null; } catch { return null; }
}
export function rememberTier(t: Tier | null) {
  try { if (t) localStorage.setItem(TIER_KEY, t); else localStorage.removeItem(TIER_KEY); } catch { /* private mode: it lasts for this visit */ }
}

/** The step this device starts on. */
export function detectTier(): Tier {
  const forced = forcedTier();
  if (forced) return forced;
  const gl = glSupport();
  if (!gl.ok || gl.software || gl.maxTexture < 2048) return 'plain';
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  const touch = matchMedia('(pointer: coarse)').matches;
  let tier: Tier = 'full';
  // small memory, few cores on a phone, or a reader who asked to save data: start light
  if ((nav.deviceMemory ?? 8) <= 3 || (touch && (nav.hardwareConcurrency ?? 8) <= 4) || nav.connection?.saveData) tier = 'light';
  const before = rememberedTier();
  return before ? lower(tier, before) : tier;
}

/** Most device pixels per CSS pixel worth drawing on each step: more costs frames and shows nothing new. */
export const pixelRatioCap = (tier: Tier) => (tier === 'full' ? 2 : 1.5);

/** Does this reader want things to stay still? (the app's calm setting, or the system's) */
export function prefersStill(): boolean {
  return document.documentElement.dataset.motion === 'reduced' || matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Watches how long frames take while something moves, and says when the device cannot keep up.
 *  Feed it every animated frame; it ignores the first frames after a pause (they include start-up work). */
export class FrameGovernor {
  private sum = 0; private n = 0; private skip = 8; private slowRuns = 0;
  /** `budgetMs`: the average frame time above which a run of frames counts as slow (33 ms is 30 frames a second). */
  constructor(private onSlow: () => void, private budgetMs = 30, private window = 40) {}
  /** Something starts moving after a pause: the next few frames are not counted. */
  rest() { this.skip = 6; this.sum = 0; this.n = 0; }
  frame(dtMs: number) {
    if (this.skip > 0) { this.skip--; return; }
    if (dtMs > 250) return; // the tab was away
    this.sum += dtMs; this.n++;
    if (this.n < this.window) return;
    const avg = this.sum / this.n;
    this.sum = 0; this.n = 0;
    // two slow windows, not one: a single hitch (a texture upload, a garbage collection) is not a weak device
    if (avg > this.budgetMs) { if (++this.slowRuns >= 2) { this.slowRuns = 0; this.onSlow(); } } else this.slowRuns = 0;
  }
}
