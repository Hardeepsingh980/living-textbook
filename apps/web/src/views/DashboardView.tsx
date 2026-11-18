// Home for a signed-in reader, starting from who they are (lib/profile.ts):
//   - a student: their class, their latest lessons, their class's shelf, diagrams for their class, search, scan
//   - a teacher: what a teacher makes (a class film from a chapter, a short video), books by class, then progress
//   - a parent: the note for parents and what their child can do here
// What is being made right now keeps going in the background and shows at the top while it runs. On the first visit
// the three onboarding questions open once (components/onboarding).
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useReader } from '../lib/firebase';
import { listJobs, getLibrary } from '../lib/api';
import { getMe, getInsights, type Insights, type Lesson } from '../lib/progress';
import { getCatalog, onShelfOf, shelfUrl, bookUrl, SUBJECT_LOOK, type ShelfBook } from '../lib/books';
import { openOnboarding, useProfile, useProfileStore, type Profile } from '../lib/profile';
import { listClasses } from '../components/onboarding/rules';
import type { Job } from '../lib/types';
import { Link, navigate } from '../lib/nav';
import { Icon } from '../components/Icon';
import { GeminiSpark } from '../components/GeminiSpark';
import { JobCard, active } from '../components/JobCard';
import { SearchBar } from '../components/SearchBar';
import { SpineFace, isListed, isOpenable, lookOf, spineShape } from './books/parts';
import '../books.css';
import '../onboarding.css';

export function DashboardView({ onPhoto }: { onPhoto: (f: File) => void }) {
  const reader = useReader();
  const profile = useProfile();
  const syncedFor = useProfileStore((s) => s.syncedFor);
  const [jobs, setJobs] = useState<Job[] | null>(null);
  const [lessons, setLessons] = useState<Lesson[] | null>(null);
  const [ins, setIns] = useState<Insights | null>(null);
  const timer = useRef<number | null>(null);
  useEffect(() => {
    let off = false;
    // what to pick up: lessons opened (with how far the reader got) and pages made but not opened yet, newest first
    Promise.all([getMe().then((m) => m.lessons).catch(() => [] as Lesson[]), getLibrary().catch(() => [])]).then(([opened, made]) => {
      if (off) return;
      const seen = new Set(opened.map((l) => l.experienceId));
      const fresh: Lesson[] = made.filter((p) => !seen.has(p.id)).map((p) => ({ experienceId: p.id, title: p.title, subject: p.subject, kind: p.kind, language: p.language, pageImageUrl: p.pageImageUrl, openedAt: p.createdAt, lastAt: p.createdAt, opens: 0, steps: 0, totalSteps: 0, completed: false, seconds: 0, questions: 0 }));
      setLessons([...opened, ...fresh].sort((a, b) => (b.lastAt || '').localeCompare(a.lastAt || '')));
    });
    getInsights().then((i) => { if (!off) setIns(i); }).catch(() => {});
    const load = async () => {
      const js = await listJobs().catch(() => [] as Job[]);
      if (off) return;
      setJobs(js);
      if (js.some(active)) timer.current = window.setTimeout(load, 4000); // while something is being made, keep it fresh
    };
    void load();
    return () => { off = true; if (timer.current) clearTimeout(timer.current); };
  }, [reader?.uid]);

  // the first visit: the three questions open once, after the account's own answers (from another device) were looked at
  useEffect(() => {
    if (reader && syncedFor === reader.uid && !profile?.onboardedAt && !useProfileStore.getState().open) openOnboarding('first');
  }, [reader, syncedFor, profile?.onboardedAt]);

  const role = profile?.role ?? 'student';
  const cls = profile?.classLevel;
  const making = jobs?.filter(active) ?? [];
  const videos = jobs?.filter((j) => j.status === 'ready' || j.status === 'failed') ?? [];

  const continueSection = <ContinueSection lessons={lessons} title={role === 'parent' ? 'Lessons opened here' : 'Continue'} />;
  const makingSection = making.length > 0 && (
    <section className="dash-section" aria-labelledby="dash-making">
      <div className="section-head"><h2 id="dash-making">Being made now</h2><span className="muted small">It keeps going if you leave.</span></div>
      <div className="job-grid">{making.map((j) => <JobCard key={j.id} job={j} />)}</div>
    </section>
  );
  const videosSection = videos.length > 0 && (
    <section className="dash-section" aria-labelledby="dash-videos">
      <div className="section-head"><h2 id="dash-videos">Your videos</h2><Link to="/app/library?tab=videos" className="link">All videos</Link></div>
      <div className="job-grid">{videos.slice(0, 6).map((j) => <JobCard key={j.id} job={j} />)}</div>
    </section>
  );
  const weekSection = ins && ins.stats.lessons > 0 && (
    <section className="dash-section week" aria-labelledby="dash-week">
      <div className="section-head"><h2 id="dash-week">{role === 'teacher' ? 'Your progress this week' : 'This week'}</h2><Link to="/app/progress" className="link">{role === 'parent' ? 'Progress' : 'My progress'}</Link></div>
      <div className="week-row">
        <div className="tile"><span className="n">{ins.stats.streak}</span><span className="l">day streak</span></div>
        <div className="tile"><span className="n">{ins.stats.minutes}</span><span className="l">minutes</span></div>
        <div className="tile"><span className="n">{ins.stats.accuracy != null ? `${Math.round(ins.stats.accuracy * 100)}%` : '–'}</span><span className="l">quiz answers right</span></div>
        {ins.suggestions[0] && <div className="suggestion small-suggestion"><span className="tack" aria-hidden="true" /><h3>{ins.suggestions[0].title}</h3><p>{ins.suggestions[0].line}</p></div>}
      </div>
    </section>
  );
  const upload = (
    <label className="start-card"><span className="start-icon"><Icon name="upload" size={30} /></span><b>Upload a photo</b><span>A photo of a page that you took before</span>
      <input type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) onPhoto(f); e.target.value = ''; }} /></label>
  );

  return (
    <div className="page dash me-home enter-page">
      <Hello profile={profile} name={reader?.name} />

      {role === 'teacher' ? (
        <>
          <section className="start-row me-lead" aria-label="Make something for your class">
            <button className="start-card hot" onClick={() => navigate('/app/new/chapter')}><span className="start-icon"><Icon name="doc" size={30} /></span><b>Make a class film from a chapter</b><span>A chapter PDF becomes a film with a voice and a quiz</span></button>
            <Link to={shelfUrl(cls)} className="start-card"><span className="start-icon"><Icon name="library" size={30} /></span><b>Books by class</b><span>{cls ? `Open the class ${cls} shelves, or any class` : 'Every NCERT book, class 1 to 12'}</span></Link>
            <button className="start-card" onClick={() => navigate('/app/new/short')}><span className="start-icon"><Icon name="film" size={30} /></span><b>Make a short video</b><span>One page becomes a short video with a voice</span></button>
            <button className="start-card" onClick={() => navigate('/scan')}><span className="start-icon"><Icon name="camera" size={30} /></span><b>Scan a page</b><span>Show the class a page come alive</span></button>
          </section>
          {makingSection}
          {videosSection}
          {weekSection}
          {profile?.classes && profile.classes.length > 1 ? <TeacherShelves classes={profile.classes} /> : <ClassShelf cls={cls} who="teacher" />}
          {continueSection}
        </>
      ) : role === 'parent' ? (
        <>
          <ParentNote />
          <ChildCan cls={cls} />
          <ClassShelf cls={cls} who="parent" />
          {makingSection}
          {continueSection}
          {weekSection}
        </>
      ) : (
        <>
          <section className="start-row me-start" aria-label="Start something">
            <button className="start-card hot" onClick={() => navigate('/scan')}><span className="start-icon"><Icon name="camera" size={30} /></span><b>Scan a page</b><span>Point the camera at a textbook</span></button>
            {upload}
            <Link to={shelfUrl(cls)} className="start-card"><span className="start-icon"><Icon name="book" size={30} /></span><b>Open a book</b><span>{cls ? `Your class ${cls} books, page by page` : 'Every NCERT book, class 1 to 12'}</span></Link>
            <button className="start-card" onClick={() => navigate('/app/new/short')}><span className="start-icon"><Icon name="film" size={30} /></span><b>Short video</b><span>One page becomes a video with a voice</span></button>
          </section>
          {makingSection}
          {continueSection}
          <ClassShelf cls={cls} who="student" />
          <ClassDiagrams cls={cls} />
          {videosSection}
          {weekSection}
        </>
      )}
    </div>
  );
}

const hello = () => { const h = new Date().getHours(); return h < 5 ? 'Up late' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };

function Hello({ profile, name }: { profile: Profile | null; name?: string }) {
  const first = (name || '').split(' ')[0];
  const role = profile?.role, cls = profile?.classLevel;
  const subjects = (profile?.subjects ?? []).map((s) => SUBJECT_LOOK[s]?.short ?? s);
  const line = role === 'teacher'
    ? (profile?.classes?.length ? `You teach class${profile.classes.length > 1 ? 'es' : ''} ${listClasses(profile.classes)}.` : 'Make lessons and films for your class.')
    : role === 'parent'
      ? (cls ? `Your child is in class ${cls}.` : 'See what your child can do here.')
      : (cls ? 'Here is your class, and where you stopped.' : 'Pick a page from any textbook and bring it to life.');
  return (
    <header className="me-hello">
      <div className="me-hello-words">
        <h1>{hello()}{first ? `, ${first}` : ''}<span className="marker-dot">.</span></h1>
        <p className="me-line">
          {cls && (role === 'student' || !role) ? <span className="me-class-tag">Class {cls}</span> : null}
          <span className="muted">{line}</span>
          {subjects.length ? <span className="me-subjects muted">{subjects.join(' · ')}</span> : null}
        </p>
        <button type="button" className="link me-change" onClick={() => openOnboarding('menu')}>
          {profile?.onboardedAt && (cls || role) ? 'Change your class and settings' : 'Tell us your class'}
        </button>
      </div>
      <div className="me-search">
        <SearchBar />
      </div>
    </header>
  );
}

function ContinueSection({ lessons, title }: { lessons: Lesson[] | null; title: string }) {
  return (
    <section className="dash-section" aria-labelledby="dash-continue">
      <div className="section-head"><h2 id="dash-continue">{title}</h2>{lessons && lessons.length > 0 && <Link to="/app/library" className="link">All pages</Link>}</div>
      {lessons === null && <div className="row-wait"><GeminiSpark state="thinking" size={24} /></div>}
      {lessons && lessons.length === 0 && <div className="empty-note">Pages you bring to life show up here, with how far you got and your quiz score.</div>}
      {lessons && lessons.length > 0 && (
        <div className="lesson-strip">
          {lessons.slice(0, 8).map((l) => (
            <Link key={l.experienceId} to={`/x/${l.experienceId}`} className="lesson-tile">
              {l.pageImageUrl ? <img src={l.pageImageUrl} alt="" loading="lazy" /> : <span className="blank" />}
              <b>{l.title || 'A page'}</b>
              <span className="meter"><span style={{ width: `${l.totalSteps ? Math.round((Math.min(l.steps, l.totalSteps) / l.totalSteps) * 100) : l.completed ? 100 : 10}%` }} /></span>
              <span className="muted small">{l.quiz ? `Quiz ${l.quiz.best}/${l.quiz.total}` : l.completed ? 'Finished' : l.opens ? 'In progress' : 'New'}</span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

// ---- the class shelf: a short run of drawn spines (the same spines as /books) on one board

function useClassBooks(cls: number | undefined): ShelfBook[] | null | 'failed' {
  const [books, setBooks] = useState<ShelfBook[] | null | 'failed'>(null);
  useEffect(() => {
    if (!cls) return;
    let off = false;
    setBooks(null);
    getCatalog().then((c) => {
      if (off) return;
      // books that open first; famous books we only list are on the full shelves, not here
      const mine = c.books.filter((b) => onShelfOf(b, cls) && !isListed(b));
      setBooks([...mine.filter((b) => b.ready), ...mine.filter((b) => !b.ready)]);
    }, () => { if (!off) setBooks('failed'); });
    return () => { off = true; };
  }, [cls]);
  return books;
}

function ClassShelf({ cls, who, heading, tools }: { cls?: number; who: 'student' | 'teacher' | 'parent'; heading?: ReactNode; tools?: ReactNode }) {
  const books = useClassBooks(cls);
  const title = heading ?? (who === 'student' ? 'Your class shelf' : who === 'parent' ? `Your child's class shelf` : 'Your class shelf');
  if (!cls) {
    return (
      <section className="dash-section" aria-labelledby="dash-shelf">
        <div className="section-head"><h2 id="dash-shelf">{title}</h2></div>
        <button type="button" className="me-ask" onClick={() => openOnboarding('menu')}>
          <span className="ob-note-pin" aria-hidden="true" />
          <b>{who === 'parent' ? 'Which class is your child in?' : who === 'teacher' ? 'Which classes do you teach?' : 'Which class are you in?'}</b>
          <span>Tell us, and the books of that class stand here.</span>
        </button>
      </section>
    );
  }
  const ready = Array.isArray(books) ? books.filter((b) => b.ready).length : 0;
  return (
    <section className="dash-section" aria-labelledby={`dash-shelf-${cls}`}>
      <div className="section-head">
        <h2 id={`dash-shelf-${cls}`}>{title}</h2>
        <Link to={shelfUrl(cls)} className="link">All class {cls} books</Link>
      </div>
      {tools}
      {books === null ? <div className="row-wait"><GeminiSpark state="thinking" size={24} /></div>
        : books === 'failed' ? <div className="empty-note">The shelves did not load. <Link to={shelfUrl(cls)} className="link">Open them</Link></div>
        : !books.length ? <div className="empty-note">We do not have books for class {cls} yet.</div>
        : (
          <div className="me-shelf">
            <ul className="bk-row me-shelf-row" aria-label={`Class ${cls} books`}>
              {books.slice(0, 9).map((b, i) => <li key={b.id} className="bk-slot" style={spineShape(b, false)}><MiniSpine book={b} i={i} /></li>)}
              {books.length > 9 && <li className="bk-slot me-more-slot"><Link to={shelfUrl(cls)} className="me-more">{books.length - 9} more</Link></li>}
            </ul>
            <span className="bk-board" aria-hidden="true" />
            <p className="me-shelf-note muted small">{ready} of {books.length} open here now. Pencilled-in books are coming soon.</p>
          </div>
        )}
    </section>
  );
}

function MiniSpine({ book, i }: { book: ShelfBook; i: number }) {
  const cls = `bk-spine look-${lookOf(book).look}`;
  const style = { '--i': i } as React.CSSProperties;
  if (!isOpenable(book)) {
    return <span className={`${cls} is-soon`} style={style}><SpineFace book={book} /><span className="ob-sr">{`${book.title}, ${book.subjectLabel}. Coming soon.`}</span></span>;
  }
  return (
    <Link to={bookUrl(book.id)} className={cls} style={style} aria-label={`${book.title}, ${book.subjectLabel}, class ${book.classLevel}. Open the book.`} title={book.title}>
      <SpineFace book={book} />
    </Link>
  );
}

function TeacherShelves({ classes }: { classes: number[] }) {
  const [cls, setCls] = useState(classes[0]!);
  return (
    <ClassShelf cls={cls} who="teacher" heading="Books by class" tools={(
      <div className="me-class-switch" role="group" aria-label="Show the shelf of a class you teach">
        {classes.map((c) => <button key={c} type="button" className={`pill ${c === cls ? 'on' : ''}`} aria-pressed={c === cls} onClick={() => setCls(c)}>Class {c}</button>)}
      </div>
    )} />
  );
}

// ---- diagrams for the reader's class: shown only when the gallery answers (it is being built alongside)

type Fig = { id: string; title: string; line: string; image: string; url: string };
function readFigures(j: any): Fig[] {
  const list: any[] = Array.isArray(j) ? j : j?.figures ?? j?.items ?? j?.hits ?? [];
  return list.map((f) => ({
    id: String(f.id ?? ''),
    title: String(f.title ?? f.label ?? 'A diagram'),
    line: String(f.shows ?? f.caption ?? f.snippet ?? [f.bookTitle, f.chapterTitle].filter(Boolean).join(' · ')),
    image: String(f.thumbUrl ?? f.imageUrl ?? ''),
    url: String(f.url ?? (f.id ? `/diagrams/${encodeURIComponent(f.id)}` : '')),
  })).filter((f) => f.id && f.image && f.url);
}

function ClassDiagrams({ cls }: { cls?: number }) {
  const [figs, setFigs] = useState<Fig[]>([]);
  useEffect(() => {
    if (!cls) return;
    let off = false;
    fetch(`/api/figures?class=${cls}&limit=8`).then((r) => (r.ok ? r.json() : null)).then((j) => { if (!off && j) setFigs(readFigures(j).slice(0, 8)); }).catch(() => {});
    return () => { off = true; };
  }, [cls]);
  if (!cls || !figs.length) return null;
  return (
    <section className="dash-section" aria-labelledby="dash-diagrams">
      <div className="section-head"><h2 id="dash-diagrams">Diagrams for your class</h2><Link to={`/diagrams?class=${cls}`} className="link">All diagrams</Link></div>
      <div className="lesson-strip me-figs">
        {figs.map((f) => (
          <Link key={f.id} to={f.url} className="lesson-tile me-fig">
            <img src={f.image} alt="" loading="lazy" />
            <b>{f.title}</b>
            {f.line ? <span className="me-fig-line">{f.line}</span> : null}
          </Link>
        ))}
      </div>
    </section>
  );
}

// ---- for a parent

function ParentNote() {
  return (
    <section className="me-parent-note" aria-labelledby="dash-parents">
      <span className="me-tack" aria-hidden="true" />
      <h2 id="dash-parents">A note for parents</h2>
      <p>Your child points the phone at a page of a school book. In about 15 seconds the diagram on the page moves, a voice explains it, and a short quiz follows.</p>
      <p>There is no chat with other people and no advertising. Our AI makes each lesson and checks it against the page, but a person does not check every lesson. If a lesson and the book disagree, the book is right.</p>
      <Link to="/parents" className="secondary">Read the note for parents</Link>
    </section>
  );
}

function ChildCan({ cls }: { cls?: number }) {
  const items: { icon: string; title: string; line: string; to?: string; action?: string }[] = [
    { icon: 'camera', title: 'Scan a page', line: 'Point the phone at a page of a school book. The page comes alive as a lesson.', to: '/scan', action: 'Try it' },
    { icon: 'book', title: cls ? `Open a class ${cls} book` : 'Open a book', line: 'Take a book off the shelf and start from any page.', to: shelfUrl(cls), action: 'Open the shelves' },
    { icon: 'mic', title: 'Ask the tutor', line: 'Ask a question out loud or type it. The tutor answers only from the page, in short, simple sentences.' },
    { icon: 'check', title: 'Take the quiz', line: 'A short quiz made from the page shows what your child remembers.' },
  ];
  return (
    <section className="dash-section" aria-labelledby="dash-can">
      <div className="section-head"><h2 id="dash-can">What your child can do here</h2></div>
      <ol className="me-can">
        {items.map((it, n) => (
          <li key={it.title} className="me-can-item">
            <span className="me-can-n" aria-hidden="true">{n + 1}</span>
            <span className="start-icon" aria-hidden="true"><Icon name={it.icon} size={26} /></span>
            <b>{it.title}</b>
            <span className="muted">{it.line}</span>
            {it.to ? <Link to={it.to} className="link me-can-go">{it.action}<Icon name="next" size={16} /></Link> : null}
          </li>
        ))}
      </ol>
    </section>
  );
}
