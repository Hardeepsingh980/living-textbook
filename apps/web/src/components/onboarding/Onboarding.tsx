// Three short questions, each skippable: who are you, which class, what helps you learn. They open once, on the first
// visit to the signed-in home; the shelves offer them with a small note; the account menu opens them again to change
// anything. Never on the homepage, never between a visitor and the scanner.
//
// The answers are saved when the reader finishes or closes (Escape, the cross, a click outside): closing early keeps
// what was chosen so far, and the questions are not asked again on their own. The learning presets switch on at once,
// so the reader sees the change while the dialog is still open.
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { LibSubject } from '@living-book/scene';
import { Icon } from '../Icon';
import { useDialog } from '../a11y/useDialog';
import { PRESETS, PRESET_KEYS, togglePreset, useA11y } from '../../lib/a11y';
import { Link, navigate } from '../../lib/nav';
import { closeOnboarding, getProfile, saveProfile, useProfileStore, type OnboardingFrom, type Role } from '../../lib/profile';
import { subjectsFor } from './rules';
import '../../onboarding.css';

const CLASSES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const ROLES: { key: Role; title: string; line: string; icon: string }[] = [
  { key: 'student', title: 'A student', line: 'I learn from my textbooks', icon: 'user' },
  { key: 'teacher', title: 'A teacher', line: 'I teach one or more classes', icon: 'school' },
  { key: 'parent', title: 'A parent', line: 'My child learns here', icon: 'heart' },
];
const STEPS = ['Who are you', 'Your class', 'What helps'] as const;

/** Rendered once, high in the app; opens whenever something asks for it (openOnboarding). */
export function OnboardingHost() {
  const open = useProfileStore((s) => s.open);
  if (!open) return null;
  return <Onboarding from={open} />;
}

type Answers = { role?: Role; classLevel?: number; classes: number[]; subjects: LibSubject[] };

function Onboarding({ from }: { from: OnboardingFrom }) {
  const start = getProfile();
  const [step, setStep] = useState(0);
  const [a, setA] = useState<Answers>(() => ({ role: start?.role, classLevel: start?.classLevel, classes: start?.classes ?? (start?.role === 'teacher' && start.classLevel ? [start.classLevel] : []), subjects: start?.subjects ?? [] }));
  const changing = from === 'menu' && !!start?.onboardedAt;
  const done = useRef(false);

  const finish = (then?: string) => {
    if (done.current) return;
    done.current = true;
    const teacher = a.role === 'teacher';
    const classes = teacher ? [...a.classes].sort((x, y) => x - y) : [];
    const classLevel = teacher ? (a.classLevel && classes.includes(a.classLevel) ? a.classLevel : classes[0]) : a.classLevel;
    const offered = new Set(teacher ? classes.flatMap((c) => subjectsFor(c).map((s) => s.key)) : subjectsFor(classLevel).map((s) => s.key));
    void saveProfile({
      ...(a.role ? { role: a.role } : {}),
      ...(classLevel ? { classLevel } : {}),
      ...(teacher && classes.length ? { classes } : {}),
      ...(a.subjects.length ? { subjects: a.subjects.filter((s) => offered.has(s)) } : {}),
      onboardedAt: start?.onboardedAt ?? new Date().toISOString(),
    });
    closeOnboarding();
    // on the shelves, the class just chosen comes onto them
    if (!then && from === 'shelves' && classLevel && location.pathname === '/books') {
      navigate(`/books?class=${classLevel}`, true);
      window.dispatchEvent(new PopStateEvent('popstate')); // the shelves follow the URL's class on popstate
      return;
    }
    if (then) navigate(then);
  };
  const ref = useDialog<HTMLDivElement>(() => finish());

  // a new step: its question is the first thing read
  const head = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } head.current?.focus({ preventScroll: true }); ref.current?.querySelector('.ob-body')?.scrollTo(0, 0); }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  const next = () => (step < STEPS.length - 1 ? setStep(step + 1) : finish());
  const skip = () => {
    // skipping leaves this step's question unanswered
    if (step === 0) setA((x) => ({ ...x, role: start?.role }));
    if (step === 1) setA((x) => ({ ...x, classLevel: start?.classLevel, classes: start?.classes ?? [], subjects: start?.subjects ?? [] }));
    next();
  };

  const title = step === 0 ? 'Who are you?'
    : step === 1 ? (a.role === 'teacher' ? 'Which classes do you teach?' : a.role === 'parent' ? 'Which class is your child in?' : 'Which class are you in?')
    : (a.role === 'student' || !a.role ? 'What helps you learn?' : 'What helps you use the app?');

  return createPortal(
    <div className="ob-back" onClick={() => finish()}>
      <div ref={ref} className="ob-card" role="dialog" aria-modal="true" aria-labelledby="ob-title" aria-describedby="ob-why" onClick={(e) => e.stopPropagation()}>
        <div className="ob-top">
          <span className="ob-tag">{changing ? 'Your class and settings' : 'Three quick questions'}</span>
          <ol className="ob-steps" aria-label={`Step ${step + 1} of ${STEPS.length}`}>
            {STEPS.map((s, i) => <li key={s} className={i < step ? 'is-done' : i === step ? 'is-now' : ''} aria-current={i === step ? 'step' : undefined}><span className="ob-dot" aria-hidden="true">{i < step ? <Icon name="check" size={14} /> : i + 1}</span><span className="ob-step-name">{s}</span></li>)}
          </ol>
          <button type="button" className="round small ob-close" onClick={() => finish()} aria-label="Close. What you chose is kept."><Icon name="close" size={20} /></button>
        </div>

        <div className="ob-body">
          <h2 id="ob-title" ref={head} tabIndex={-1} data-autofocus>{title}</h2>
          <p id="ob-why" className="ob-why">
            {step === 0 ? 'So the app starts from what you need. You can skip any question.'
              : step === 1 ? (a.role === 'teacher' ? 'Pick every class you teach. Your home opens on the first one.' : 'Your home and the shelves open on this class.')
              : 'Turn on what helps. None is fine. It works on this device, and you can change it any time.'}
          </p>
          {step === 0 && <RoleStep role={a.role} onRole={(role) => setA((x) => ({ ...x, role }))} />}
          {step === 1 && <ClassStep a={a} setA={setA} />}
          {step === 2 && <HelpStep />}
        </div>

        <div className="ob-foot">
          {step > 0 ? <button type="button" className="link ob-back-btn" onClick={() => setStep(step - 1)}><Icon name="back" size={18} />Back</button> : <span />}
          <span className="ob-foot-right">
            {step < STEPS.length - 1 && <button type="button" className="link" onClick={skip}>Skip</button>}
            <button type="button" className="primary ob-next" onClick={next}>{step < STEPS.length - 1 ? <>Next<Icon name="next" size={20} /></> : <>Done<Icon name="check" size={20} /></>}</button>
          </span>
        </div>
        {step === 2 && <p className="ob-more"><Link to="/settings/accessibility" className="link" onClick={(e) => { e.preventDefault(); finish('/settings/accessibility'); }}>All the settings</Link></p>}
      </div>
    </div>,
    document.body,
  );
}

function RoleStep({ role, onRole }: { role?: Role; onRole: (r: Role) => void }) {
  return (
    <fieldset className="ob-roles">
      <legend className="ob-sr">I am</legend>
      {ROLES.map((r) => (
        <label key={r.key} className={`ob-role ${role === r.key ? 'is-on' : ''}`}>
          <input type="radio" name="ob-role" value={r.key} checked={role === r.key} onChange={() => onRole(r.key)} />
          <span className="ob-role-icon" aria-hidden="true"><Icon name={r.icon} size={28} /></span>
          <span className="ob-role-words"><b>{r.title}</b><span>{r.line}</span></span>
          <span className="ob-tick" aria-hidden="true"><Icon name="check" size={18} /></span>
        </label>
      ))}
    </fieldset>
  );
}

function ClassStep({ a, setA }: { a: Answers; setA: (f: (x: Answers) => Answers) => void }) {
  const teacher = a.role === 'teacher';
  const subjects = teacher
    ? [...new Map(a.classes.flatMap((c) => subjectsFor(c)).map((s) => [s.key, s])).values()]
    : subjectsFor(a.classLevel);
  const toggleClass = (c: number) => setA((x) => ({ ...x, classes: x.classes.includes(c) ? x.classes.filter((y) => y !== c) : [...x.classes, c] }));
  const toggleSubject = (s: LibSubject) => setA((x) => ({ ...x, subjects: x.subjects.includes(s) ? x.subjects.filter((y) => y !== s) : [...x.subjects, s] }));
  return (
    <>
      <fieldset className="ob-classes">
        <legend className="ob-sr">{teacher ? 'Classes you teach' : 'Class'}</legend>
        {CLASSES.map((c) => {
          const on = teacher ? a.classes.includes(c) : a.classLevel === c;
          return (
            <label key={c} className={`ob-class ${on ? 'is-on' : ''}`}>
              {teacher
                ? <input type="checkbox" checked={on} onChange={() => toggleClass(c)} aria-label={`Class ${c}`} />
                : <input type="radio" name="ob-class" checked={on} onChange={() => setA((x) => ({ ...x, classLevel: c }))} aria-label={`Class ${c}`} />}
              <span aria-hidden="true">{c}</span>
            </label>
          );
        })}
      </fieldset>
      {a.role !== 'parent' && subjects.length > 0 && (
        <fieldset className="ob-subjects">
          <legend>{teacher ? 'What do you teach?' : 'Your subjects'} <span className="ob-optional">(you can skip this)</span></legend>
          <div className="ob-chips">
            {subjects.map((s) => {
              const on = a.subjects.includes(s.key);
              return (
                <label key={s.key} className={`ob-chip ${on ? 'is-on' : ''}`}>
                  <input type="checkbox" checked={on} onChange={() => toggleSubject(s.key)} />
                  <span className="ob-chip-box" aria-hidden="true">{on ? <Icon name="check" size={14} /> : null}</span>{s.label}
                </label>
              );
            })}
          </div>
        </fieldset>
      )}
    </>
  );
}

function HelpStep() {
  const profile = useA11y((s) => s.profile);
  return (
    <ul className="ob-helps">
      {PRESET_KEYS.map((k) => {
        const p = PRESETS[k], on = p.isOn(profile);
        return (
          <li key={k}>
            <label className={`ob-help ${on ? 'is-on' : ''}`}>
              <input type="checkbox" role="switch" checked={on} onChange={() => togglePreset(k)} aria-describedby={`ob-help-${k}`} />
              <span className="ob-help-icon" aria-hidden="true"><Icon name={p.icon} size={24} /></span>
              <span className="ob-help-words"><b>{p.label}</b><span id={`ob-help-${k}`}>{p.line}</span></span>
              <span className="ob-switch" aria-hidden="true"><span className="ob-knob" /><span className="ob-switch-word">{on ? 'On' : 'Off'}</span></span>
            </label>
          </li>
        );
      })}
    </ul>
  );
}

/** The small offer on the shelves: never a wall, just a note that opens the questions. Hidden once they were answered
 *  or skipped. */
export function OnboardingNote() {
  const profile = useProfileStore((s) => s.profile);
  const synced = useProfileStore((s) => s.syncedFor !== null);
  if (!synced || profile?.onboardedAt) return null;
  return (
    <button type="button" className="ob-note" onClick={() => useProfileStore.setState({ open: 'shelves' })}>
      <span className="ob-note-pin" aria-hidden="true" />
      <b>Tell us your class</b>
      <span>and the shelves open on it next time</span>
      <Icon name="next" size={18} />
    </button>
  );
}
