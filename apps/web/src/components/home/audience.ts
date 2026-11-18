// Who the homepage is talking to. The choice is kept on this device, so the page a teacher saw yesterday is the
// page they get today. A link can also pick it: /?for=teachers.
import { useCallback, useState } from 'react';
import type { Audience } from './data';
import { storedRole } from '../../lib/profile';

const KEY = 'lt.audience';

function fromUrl(): Audience | null {
  const v = new URLSearchParams(location.search).get('for');
  return v === 'teacher' || v === 'teachers' ? 'teacher' : v === 'student' || v === 'students' ? 'student' : null;
}

function remember(a: Audience) {
  try { localStorage.setItem(KEY, a); } catch { /* private mode: the choice lasts for this visit */ }
}

function initial(): Audience {
  const url = fromUrl(); if (url) { remember(url); return url; }
  // never used the switch: the onboarding profile's role speaks (a parent reads the student page)
  try { const v = localStorage.getItem(KEY) ?? (storedRole() === 'teacher' ? 'teacher' : null); return v === 'teacher' ? 'teacher' : 'student'; } catch { return 'student'; }
}

export function useAudience(): [Audience, (a: Audience) => void] {
  const [audience, setAudience] = useState<Audience>(initial);
  const choose = useCallback((a: Audience) => {
    setAudience(a);
    remember(a);
    // a link that carried ?for= has done its job: the stored choice speaks from now on
    const q = new URLSearchParams(location.search);
    if (q.has('for')) { q.delete('for'); history.replaceState(null, '', `${location.pathname}${q.size ? `?${q}` : ''}${location.hash}`); }
  }, []);
  return [audience, choose];
}
