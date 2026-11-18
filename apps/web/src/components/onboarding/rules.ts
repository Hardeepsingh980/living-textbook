// The learner's profile and the rules about it that need no browser, so they can be tested on their own.
import type { LibSubject } from '@living-book/scene';

export type Role = 'student' | 'teacher' | 'parent';
/** Who the reader is and which class they are in. Accessibility settings are not here: they belong to the device
 *  (lib/a11y.ts). The server keeps the same shape for a signed-in reader (apps/server/src/profile.ts). */
export type Profile = {
  role?: Role;
  classLevel?: number;       // 1..12: the student's class, the child's class, or the class a teacher sees first
  classes?: number[];        // a teacher: every class they teach
  subjects?: LibSubject[];
  onboardedAt?: string;      // when the questions were answered or skipped: they are not asked again
  updatedAt: string;
};

export type SyncPlan = { use: Profile | null; push: 'none' | 'if-empty' | 'overwrite' };

/** What a device does when it learns the account's profile (at sign-in, and on every visit while signed in).
 *  - The account has none: the device's profile goes to the account (only if it still has none when it arrives).
 *  - The account has one: the device takes it, so a second phone starts from the same class...
 *  - ...unless this device saved a change for this reader that did not reach the server (offline): it is sent again. */
export function planSync(device: Profile | null, account: Profile | null, unsentForThisReader: boolean): SyncPlan {
  if (!account) return device ? { use: device, push: 'if-empty' } : { use: null, push: 'none' };
  if (device && unsentForThisReader) return { use: device, push: 'overwrite' };
  return { use: account, push: 'none' };
}

const CLASS_OK = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 12;
const ROLES: Role[] = ['student', 'teacher', 'parent'];

/** A profile read back from storage, with anything odd left out (an old version, a hand-edited value). */
export function cleanProfile(raw: unknown): Profile | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const out: Profile = { updatedAt: typeof r.updatedAt === 'string' ? r.updatedAt : new Date(0).toISOString() };
  if (ROLES.includes(r.role as Role)) out.role = r.role as Role;
  if (CLASS_OK(r.classLevel)) out.classLevel = r.classLevel;
  if (Array.isArray(r.classes)) { const c = [...new Set(r.classes.filter(CLASS_OK))].sort((a, b) => a - b); if (c.length) out.classes = c; }
  if (Array.isArray(r.subjects)) { const s = r.subjects.filter((x): x is LibSubject => typeof x === 'string'); if (s.length) out.subjects = s; }
  if (typeof r.onboardedAt === 'string') out.onboardedAt = r.onboardedAt;
  return out;
}

/** The subjects a class has in the NCERT books we carry, in the order a timetable lists them. */
export function subjectsFor(cls: number | undefined): { key: LibSubject; label: string }[] {
  if (!cls) return [];
  if (cls <= 2) return [{ key: 'maths', label: 'Maths' }, { key: 'english', label: 'English' }, { key: 'hindi', label: 'Hindi' }];
  if (cls <= 5) return [{ key: 'maths', label: 'Maths' }, { key: 'evs', label: 'EVS' }, { key: 'english', label: 'English' }, { key: 'hindi', label: 'Hindi' }];
  if (cls <= 10) return [{ key: 'maths', label: 'Maths' }, { key: 'science', label: 'Science' }, { key: 'social-science', label: 'Social science' }, { key: 'english', label: 'English' }, { key: 'hindi', label: 'Hindi' }];
  return [{ key: 'physics', label: 'Physics' }, { key: 'chemistry', label: 'Chemistry' }, { key: 'biology', label: 'Biology' }, { key: 'maths', label: 'Maths' }, { key: 'english', label: 'English' }, { key: 'hindi', label: 'Hindi' }];
}

/** "6, 7 and 9" */
export function listClasses(cs: number[]): string {
  if (cs.length <= 1) return cs.join('');
  return `${cs.slice(0, -1).join(', ')} and ${cs[cs.length - 1]}`;
}
