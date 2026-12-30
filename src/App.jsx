import { AmbientPattern } from './ui/AmbientPattern';
import { useStoryTransition } from './ui/useStoryTransition';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { fetchWrapped, NotFoundError, RateLimitError } from './api';
import { SLIDE_DURATION } from './constants';
import { mapDebaterToWrapped } from './DebaterMapper';
import { mapJudgeToWrapped } from './JudgeMapper';
import { PersonalitiesGallery } from './PersonalitiesGallery';
import { QuizContainer } from './quiz';
import { ErrorScreen, Landing, NotEligible, SignIn } from './screens';
import { SLIDES } from './slides/registry';
import './slides/slides.css';
import './arcade.css';
import './slides/patterns.css';
import './slides/palette.css';
import { NavBar, ProgressSegments, SlideMeta } from './ui/Chrome';

const VIEWS = ['home', 'email', 'slideshow', 'not-eligible', 'error', 'quiz', 'personalities'];
const DEMO_ENABLED = import.meta.env.DEV || import.meta.env.VITE_DEMO === '1';

function readSavedQuiz() {
  try {
    return JSON.parse(localStorage.getItem('quizResults') || 'null');
  } catch {
    return null;
  }
}

export default function App() {
  // The quiz and the gallery need no lookup, so links straight to them work.
  const [view, setView] = useState(() => {
    const h = window.location.hash.slice(1);
    return h === 'quiz' || h === 'personalities' ? h : 'home';
  });
  const [role, setRole] = useState(null); // 'debater' | 'judge'
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [problem, setProblem] = useState(null); // {reason, rounds} | {rateLimited}
  const [wrapped, setWrapped] = useState(null);
  const [savedQuiz, setSavedQuiz] = useState(null);
  const [startAt, setStartAt] = useState(0);
  const wrappedRef = useRef(null);
  wrappedRef.current = wrapped;
  const roleRef = useRef(null);
  roleRef.current = role;

  // --- views and the back button: every view has a hash; Back walks them one at a time ---
  const go = useCallback((next) => {
    setView(next);
    const hash = next === 'home' ? '' : `#${next}`;
    if (window.location.hash !== hash) {
      if (next === 'home') window.history.pushState(null, '', window.location.pathname + window.location.search);
      else window.location.hash = next;
    }
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const onHash = () => {
      const h = window.location.hash.slice(1) || 'home';
      if (!VIEWS.includes(h)) return setView('home');
      if (h === 'slideshow' && !wrappedRef.current) return setView(roleRef.current ? 'email' : 'home');
      if (h === 'email' && !roleRef.current) return setView('home');
      setView(h);
    };
    window.addEventListener('hashchange', onHash);
    window.addEventListener('popstate', onHash);
    return () => {
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('popstate', onHash);
    };
  }, []);

  const restart = useCallback(() => {
    roleRef.current = null;
    setWrapped(null);
    setRole(null);
    setEmail('');
    setFormError('');
    setSavedQuiz(null);
    go('home');
  }, [go]);

  const startSlideshow = useCallback((payload, seasonPreview = null) => {
    const mapped = payload.role === 'judge' ? mapJudgeToWrapped(payload) : mapDebaterToWrapped(payload);
    if (DEMO_ENABLED && ['growth', 'steady', 'best', 'starting'].includes(seasonPreview)) {
      const season = mapped.slides.find(s => s.type === 'growth');
      if (season) {
        season.data = { ...season.data, mode: seasonPreview, preview: true };
        if (seasonPreview === 'steady') {
          season.data.series = season.data.series.map(s => ({ ...s, last: s.first, rise: 0 }));
        }
        season.label = ({growth:'Growth',steady:'Holding your ground',best:'Your strongest showing',starting:'Your starting point'})[seasonPreview];
      }
    }
    // Set the ref now: the hashchange from go() can fire before React re-renders.
    wrappedRef.current = mapped;
    setWrapped(mapped);
    go('slideshow');
  }, [go]);

  // Dev and preview builds: ?demo=debater or ?demo=judge loads the sample payloads.
  useEffect(() => {
    if (!DEMO_ENABLED) return;
    const params = new URLSearchParams(window.location.search);
    const demo = params.get('demo');
    if (params.get('still') === '1') document.documentElement.classList.add('still');
    const screen = params.get('screen');
    if (screen === 'not-found' || screen === 'not-enough-rounds') {
      roleRef.current = 'debater';
      setRole('debater');
      setProblem({ reason: screen, rounds: 6 });
      go('not-eligible');
      return;
    }
    if (screen === 'error') {
      setProblem({ rateLimited: false });
      go('error');
      return;
    }
    if (screen === 'email') {
      roleRef.current = params.get('role') === 'judge' ? 'judge' : 'debater';
      setRole(params.get('role') === 'judge' ? 'judge' : 'debater');
      go('email');
      return;
    }
    if (demo !== 'debater' && demo !== 'judge') return;
    const load = demo === 'judge' ? import('./dev/sample-judge.json') : import('./dev/sample-debater.json');
    load.then((m) => {
      roleRef.current = demo;
      setRole(demo);
      setStartAt(Math.max(0, Number(params.get('slide') || 1) - 1));
      const payload = structuredClone(m.default);
      startSlideshow(payload, params.get('growth'));
    });
  }, [startSlideshow, go]);

  const submitEmail = async () => {
    setLoading(true);
    setFormError('');
    try {
      const payload = await fetchWrapped(role, email.trim());
      if (payload.role === 'debater' && !payload.eligibility.eligible) {
        setProblem({ reason: 'not-enough-rounds', rounds: payload.eligibility.rounds });
        go('not-eligible');
        return;
      }
      startSlideshow(payload);
    } catch (err) {
      if (err instanceof NotFoundError) {
        setProblem({ reason: 'not-found' });
        go('not-eligible');
      } else {
        console.error(err);
        setProblem({ rateLimited: err instanceof RateLimitError });
        go('error');
      }
    } finally {
      setLoading(false);
    }
  };

  // Temporary preview entry while the email lookup screen is shelved.
  const chooseRole = async (r) => {
    roleRef.current = r;
    setRole(r);
    setFormError('');
    setStartAt(0);
    try {
      const sample = r === 'judge'
        ? await import('./dev/sample-judge.json')
        : await import('./dev/sample-debater.json');
      if (roleRef.current !== r) return;
      startSlideshow(structuredClone(sample.default));
    } catch (error) {
      console.error(error);
      setProblem({ rateLimited: false });
      go('error');
    }
  };

  const startQuiz = () => go('quiz');
  const viewSavedQuiz = () => {
    setSavedQuiz(readSavedQuiz());
    go('quiz');
  };

  if (view === 'quiz') {
    return (
      <QuizContainer
        email={wrapped ? email.trim() : ''}
        userType={wrapped ? role : null}
        existingQuizData={savedQuiz}
        onReturnToWrapped={wrapped ? () => go('slideshow') : null}
        onReturnToHome={restart}
        onViewPersonalities={() => go('personalities')}
      />
    );
  }
  if (view === 'personalities') return <PersonalitiesGallery onBack={() => (wrapped ? go('slideshow') : restart())} />;

  if (view === 'slideshow' && wrapped) {
    return <Slideshow wrapped={wrapped} startAt={startAt} onHome={restart} onStartQuiz={startQuiz} />;
  }

  let screen;
  if (view === 'email' && role) {
    screen = (
      <SignIn
        role={role}
        email={email}
        setEmail={setEmail}
        onSubmit={submitEmail}
        loading={loading}
        error={formError}
        onBack={restart}
        onSwitchRole={() => chooseRole(role === 'judge' ? 'debater' : 'judge')}
      />
    );
  } else if (view === 'not-eligible' && problem) {
    screen = <NotEligible {...problem} email={email.trim()} role={role} onRetry={() => go('email')} onHome={restart} />;
  } else if (view === 'error' && problem) {
    screen = <ErrorScreen rateLimited={problem.rateLimited} onRetry={() => go('email')} onHome={restart} />;
  } else {
    screen = (
      <Landing
        onSelectRole={chooseRole}
        onStartQuiz={startQuiz}
        onViewSavedResults={viewSavedQuiz}
        hasSavedQuiz={Boolean(readSavedQuiz())}
        onViewPersonalities={() => go('personalities')}
      />
    );
  }
  return (
    <div className="app">
      <main className="stage grid-bg" style={{ padding: '28px var(--pad-x) 32px' }}>{screen}</main>
    </div>
  );
}

// ---- Slideshow ---------------------------------------------------------------

const TAP_MOVE = 10; // px: less than this is a tap
const SWIPE = 50; // px
const HOLD_MS = 250; // a press longer than this is a hold (pause), not a tap

function Slideshow({ wrapped, startAt = 0, onHome, onStartQuiz }) {
  const { slides } = wrapped;
  const [index, setIndex] = useState(Math.min(startAt, wrapped.slides.length - 1));
  const [pauseReason, setPauseReason] = useState(null);
  const paused = pauseReason !== null;
  const togglePause = useCallback(() => setPauseReason(reason => reason ? null : 'manual'), []);
  const changeSlide = useCallback(target => {
    setPauseReason(reason => reason === 'inspect' ? null : reason);
    setIndex(target);
  }, []);
  const [holding, setHolding] = useState(false);
  const [toast, setToast] = useState(null);
  const remaining = useRef(SLIDE_DURATION);
  const press = useRef(null);

  const slide = slides[index];
  const entry = SLIDES[slide.type];
  const pattern = entry?.pattern ?? 'scanlines';
  const duration = slide.duration ?? SLIDE_DURATION;
  const held = Boolean(slide.hold);
  const atEnd = index === slides.length - 1;

  const story = useRef(null);
  const { move, transition } = useStoryTransition(slides, Math.min(startAt, slides.length - 1), changeSlide, story, pauseReason === 'manual');
  const next = useCallback(() => move((i) => Math.min(i + 1, slides.length - 1)), [move, slides.length]);
  const prev = useCallback(() => move((i) => Math.max(i - 1, 0)), [move]);
  const jump = useCallback((i) => move(Math.max(0, Math.min(i, slides.length - 1))), [move, slides.length]);


  useLayoutEffect(() => {
    // A paused jump should show the complete chart, even before playback resumes.
    if (paused && story.current) {
      for (const animation of story.current.getAnimations({ subtree: true })) {
        if (['draw-steps', 'reveal-score', 'trace'].includes(animation.animationName)
          && animation.currentTime === 0) animation.finish();
      }
    }
  }, [index, paused]);

  // Auto-advance. Pausing keeps the time left, so the progress bar and the timer agree.
  useEffect(() => {
    remaining.current = duration;
  }, [index, duration]);
  useEffect(() => {
    if (paused || holding || held || atEnd) return undefined;
    const started = Date.now();
    const timer = setTimeout(next, remaining.current);
    return () => {
      clearTimeout(timer);
      remaining.current = Math.max(0, remaining.current - (Date.now() - started));
    };
  }, [index, paused, holding, held, atEnd, next]);

  // Keyboard: arrows move, space pauses, Escape goes home.
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest?.('input, textarea, select, summary')) return;
      if (e.key === 'ArrowRight') next();
      else if (e.key === 'ArrowLeft') prev();
      else if (e.key === ' ' && !e.target.closest?.('button, a, select, summary')) {
        e.preventDefault();
        togglePause();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, prev, togglePause]);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  // Tap the left third to go back, elsewhere to go on; swipe sideways; press and hold to pause.
  const onPointerDown = (e) => {
    if (e.target.closest('button, a, input, select, summary, label, [role="button"]')) return;
    press.current = { x: e.clientX, y: e.clientY, t: Date.now(), rect: e.currentTarget.getBoundingClientRect() };
    setHolding(true);
  };
  const onPointerUp = (e) => {
    const p = press.current;
    press.current = null;
    setHolding(false);
    if (!p) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    if (Math.hypot(dx, dy) < TAP_MOVE && Date.now() - p.t < HOLD_MS) {
      if (e.clientX - p.rect.left < p.rect.width / 3) prev();
      else next();
    } else if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > SWIPE) {
      if (dx > 0) prev();
      else next();
    }
  };
  const onPointerCancel = () => {
    press.current = null;
    setHolding(false);
  };

  const actions = { onInspect: () => setPauseReason(reason => reason ?? 'inspect'), onStartQuiz, onHome, onJump: jump, toast: setToast, total: slides.length };
  const Component = entry?.Component;
  const previousPattern = SLIDES[transition.from]?.pattern;
  const changePattern = wrapped.role === 'debater' && !transition.static &&
    previousPattern && previousPattern !== pattern;

  return (
    <div className="app">
      <main
        className="stage"
        data-pattern={pattern}
        style={{ '--slide-duration': `${duration}ms` }}
        aria-roledescription="slideshow"
      >
        <ProgressSegments count={slides.length} current={index} paused={paused || holding} held={held} onJump={jump} />
        {(pattern !== 'dots' || slide.type === 'rounds') && (
          <AmbientPattern key={pattern} pattern={pattern}/>
        )}
        {changePattern && (
          <div key={slide.id} className="pattern-exit" data-pattern={previousPattern} aria-hidden="true" />
        )}
        <SlideMeta label={slide.label} index={index} total={slides.length} onHome={onHome} />
        <section
          className={`slide-area arcade-${slide.type}`}
          ref={story}
          data-motion={!transition.static && !document.documentElement.classList.contains("still") && !matchMedia("(prefers-reduced-motion: reduce)").matches}
          data-static={transition.static} data-effect={transition.static ? undefined : transition.effect} data-direction={transition.direction}
          aria-live="polite"
          aria-label={`${slide.label}, slide ${index + 1} of ${slides.length}`}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerCancel}
          onPointerLeave={onPointerCancel}
        >
          {Component ? <Component key={slide.id} slide={slide} actions={actions} /> : null}
        </section>
        <NavBar
          onPrev={prev}
          onNext={next}
          paused={paused}
          onTogglePause={togglePause}
          atStart={index === 0}
          atEnd={atEnd}
          held={held}
        />
        {toast && <div className="toast" role="status">{toast}</div>}
      </main>
    </div>
  );
}
