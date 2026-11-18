// The reader's accessibility settings on this device. One store for the whole app:
//   - React code reads them with useA11y(); other code (the scene renderer, the tutor) with getA11y() / onA11yChange().
//   - Every change is written to <html> as data attributes and one CSS variable, so styles react to them with
//     selectors such as :root[data-contrast="high"] or :root[data-motion="reduced"], and never read the store.
// Settings stay in localStorage. They change how things are drawn and spoken here; a lesson itself is made once and
// shared, so nothing from this profile may be baked into a lesson.
import { create } from 'zustand';
import { DEFAULT_A11Y, type A11yProfile } from '@living-book/scene';

const KEY = 'lt.a11y';

function load(): A11yProfile {
  try { return { ...DEFAULT_A11Y, ...(JSON.parse(localStorage.getItem(KEY) || '{}') as Partial<A11yProfile>) }; }
  catch { return { ...DEFAULT_A11Y }; }
}

/** Write the profile where CSS can see it. */
export function applyA11y(p: A11yProfile) {
  const root = document.documentElement;
  root.dataset.cvd = p.colourVision;
  root.dataset.patterns = p.patterns ? 'on' : 'off';
  root.dataset.contrast = p.contrast;
  root.dataset.font = p.font;
  root.dataset.spacing = p.spacing;
  root.dataset.motion = p.motion;
  root.dataset.ruler = p.readingRuler ? 'on' : 'off';
  root.style.setProperty('--text-scale', String(p.textScale));
}

type A11yState = { profile: A11yProfile; set: (patch: Partial<A11yProfile>) => void; reset: () => void };

export const useA11y = create<A11yState>((set, get) => ({
  profile: load(),
  set: (patch) => {
    const profile = { ...get().profile, ...patch };
    try { localStorage.setItem(KEY, JSON.stringify(profile)); } catch { /* private mode: the setting lasts for this visit */ }
    applyA11y(profile);
    set({ profile });
  },
  reset: () => get().set({ ...DEFAULT_A11Y }),
}));

export const getA11y = (): A11yProfile => useA11y.getState().profile;
export const onA11yChange = (fn: (p: A11yProfile) => void) => useA11y.subscribe((s) => fn(s.profile));

if (typeof document !== 'undefined') applyA11y(getA11y());
