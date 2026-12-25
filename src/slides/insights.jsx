import { useLayoutEffect, useRef } from 'react';
import { Student, Medal } from '../ui/Arcade';
// The 2026 additions: what your Content, Style and Strategy marks say about you.
import { MeterBar } from '../ui/Charts';
import { FINISH_LABEL, fmt1, fmtMark, ordinal, roundLabel, signed, topShare, tournamentShort } from '../utils/format';

const pctNote = (r) =>
  r.percentile != null
    ? `Better than ${Math.round(r.percentile)}% of debaters`
    : r.fieldMean != null
      ? `${signed(r.value - r.fieldMean)} vs the circuit`
      : '';

// Read the same animation clock as the bar, timeline or stamp.
function AnimatedMark({ value, format, selector, sample }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const node = ref.current;
    const section = node.closest('.slide-area');
    if (section.dataset.motion !== 'true') return;
    const target = selector ? node.closest('.stat-row, .cat-row, .s').querySelector(selector) : node;
    const clock = target?.getAnimations().find(a => a.animationName === 'fill-meter' || a.animationName === 'season-sweep' || a.animationName === 'league-count');
    if (!clock) return;
    let frame;
    function update() {
      const timing = clock.effect.getComputedTiming();
      const progress = timing.progress ?? 0;
      node.textContent = format(sample ? sample(progress) : value * progress);
      if (clock.playState === 'finished' || clock.playState === 'idle') node.textContent = format(value);
      else frame = requestAnimationFrame(update);
    }
    update();
    return () => cancelAnimationFrame(frame);
  }, [value, format, selector, sample]);
  return <span ref={ref} className={sample && !selector ? 'league-total' : undefined}>{format(value)}</span>;
}
export function ScoresheetSlide({ slide }) {
  const { rows, strongest } = slide.data;
  return (
    <div className="s">
      <p className="eyebrow rise">Judges mark every speech on three things</p>
      <h2 className="headline rise d1" style={{ marginTop: 8 }}>Your scoresheet</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 26, marginTop: 30 }}>
        {rows.map((r, i) => (
          <div key={r.key} className={`cat-row rise d${i + 2}`} data-best={r.key === strongest} style={{ "--delay": (i * .25 + .3) + "s" }}>
            <span className="name"><span className={`skill-icon skill-${r.key}`} aria-hidden="true"/>{r.label} <span className="small" style={{ fontFamily: 'var(--font-body)', fontWeight: 400 }}>· {r.blurb}</span></span>
            <span className="score"><AnimatedMark value={r.value} format={fmt1} selector=".grow"/><small>/{r.scale}</small></span>
            <div className="bar">
              <MeterBar
                value={r.value}
                max={r.scale}
                mark={r.fieldMean}
                delay={0.5 + i * 0.25}
                label={`${r.label} ${fmt1(r.value)} out of ${r.scale}${r.fieldMean != null ? `, circuit average ${fmt1(r.fieldMean)}` : ''}`}
              />
            </div>
            <span className="note">{pctNote(r)}</span>
          </div>
        ))}
      </div>
      <p className="small s-foot">
        Bars are your prelim average. The white tick is the circuit average. Replies are left out.
      </p>
    </div>
  );
}

export function EdgeSlide({ slide }) {
  const { strongest, weakest, best } = slide.data;
  const sameAsWeakest = strongest.key === weakest.key;
  return (
    <div className="s">
      <div className={`ability ability-${strongest.key}`} aria-hidden="true">
        <span className={`skill-icon skill-${strongest.key}`}/>
        <i/><i/><i/>
      </div>      <p className="eyebrow rise">Your edge is</p>
      <h2 className="headline rise d1" style={{ marginTop: 8, fontSize: 'clamp(48px, 16vw, 64px)' }}>
        <span className="red">{strongest.label}</span>
      </h2>
      <p className="body rise d2" style={{ marginTop: 10 }}>
        {strongest.percentile != null
          ? <>Top <b className="red-ink">{topShare(strongest.percentile)}%</b> of the circuit for {strongest.blurb}.</>
          : <>Your strongest mark against the circuit: {strongest.blurb}.</>}
      </p>
      {best && (
        <div className="edge-reveal rise d3">
          <span className="t-lab">Your best {strongest.label.toLowerCase()} mark</span>
          <span className="t-num">{fmtMark(best.mark)}<span className="dim" style={{ fontSize: '0.5em' }}>/{best.scale}</span></span>
          <span className="t-lab">{tournamentShort(best.tournament)} · {roundLabel(best.round)}</span>
        </div>
      )}

      {!sameAsWeakest && (
        <div className="s-foot rise d5" style={{ borderTop: '1px solid var(--line)', paddingTop: 16 }}>
          <p className="small" style={{ margin: 0 }}>Next to sharpen</p>
          <p className="body" style={{ marginTop: 4 }}>
            <b style={{ color: 'var(--white)' }}>{weakest.label}</b>, {weakest.blurb}
            {weakest.percentile != null ? <> · {ordinal(weakest.percentile)} percentile</> : null}.
          </p>
        </div>
      )}
    </div>
  );
}

export function WinsSlide({ slide }) {
  const { rows, top, wonSpeeches, lostSpeeches } = slide.data;
  return (
    <div className="s">
      <p className="eyebrow rise">When you win, it’s your</p>
      <h2 className="headline rise d1" style={{ marginTop: 8 }}><span className="red">{top.label}</span> that jumps</h2>
      <p className="body rise d2" style={{ marginTop: 10 }}>
        {fmt1(top.won)} in wins against {fmt1(top.lost)} in losses, out of {top.scale}.
      </p>
      <div className="matchup rise d3">
        <div className="match-head">
          <b>Wins ({wonSpeeches})</b><b>Losses ({lostSpeeches})</b>
        </div>
        {rows.map(r => (
          <div key={r.key} className={r.key === top.key ? 'match-row largest' : 'match-row'}>
            <h3><span className={`skill-icon skill-${r.key}`} aria-hidden="true"/>{r.label}</h3>
            <strong>{fmt1(r.won)}</strong>
            <span>{signed(r.won - r.lost)}</span>
            <strong>{fmt1(r.lost)}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

const SEAT = { 1: '1st speaker', 2: '2nd speaker', 3: '3rd speaker' };

export function SeatSlide({ slide }) {
  const { rows, best } = slide.data;
  return (
    <div className="s">
      <p className="eyebrow rise">You’re at your best as</p>
      <h2 className="headline rise d1" style={{ marginTop: 8, fontSize: 'clamp(44px, 14vw, 56px)' }}>
        <span className="red">{SEAT[best.position]}</span>
      </h2>
      <p className="body rise d2" style={{ marginTop: 10 }}>
        {best.delta >= 0
          ? <>{signed(best.delta)} above other {SEAT[best.position]}s on the circuit.</>
          : <>Closest to the circuit’s {SEAT[best.position]}s.</>}
      </p>
      <div className="lineup rise d3" style={{ "--seats": rows.length }}>
        {rows.map(r => (
          <div key={r.position} className={r.position === best.position ? 'lead' : ''} style={{ "--slot": rows.indexOf(r) }}>
            <div className="seat-stage"><Student pose={r.position}/></div>
            <b>{SEAT[r.position]}</b>
            <strong>{fmt1(r.total)}</strong>
            <span>{r.speeches} speeches</span>
          </div>
        ))}
      </div>
      <p className="small">Average of content, style and strategy per seat, prelims only.</p>
    </div>
  );
}

function Spark({ points, color }) {
  const W = 300;
  const H = 52;
  const vals = points.map((p) => p.value);
  const lo = Math.min(...vals);
  const hi = Math.max(...vals);
  const x = (i) => 3 + (i * (W - 6)) / Math.max(points.length - 1, 1);
  const y = (v) => 3 + (1 - (v - lo) / (hi - lo || 1)) * (H - 6);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden="true" shapeRendering="crispEdges">
      <polyline points={points.map((p, i) => `${x(i)},${y(p.value)}`).join(" ")} stroke={color} strokeWidth="3" fill="none" pathLength="1" className="trail-line"/>
      {points.map((p, i) => (
        <rect key={i} style={{ "--point-time": (.5 + i * 1.35 / Math.max(1, points.length - 1)) + "s" }} x={x(i) - 3} y={y(p.value) - 3} width="6" height="6" fill={i === points.length - 1 ? 'var(--white)' : color} />
      ))}
    </svg>
  );
}

export function GrowthSlide({ slide }) {
  const { series, top, from, to } = slide.data;
  const grew = top.rise > 0;
  return (
    <div className="s">
      <p className="eyebrow rise">From {from} to {to}</p>
      <h2 className="headline rise d1" style={{ marginTop: 8 }}>
        {grew ? <>Your <span className="red">{top.label}</span> grew the most</> : 'You held your level'}
      </h2>
      <div className="stat-rows rise d2" style={{ marginTop: 28 }}>
        {series.map((s) => (
          <div key={s.key} className="stat-row trail" data-gold={s.key === top.key}>
            <span className="k" style={{ minWidth: 80 }}>{s.label}</span>
            <i className="season-line" aria-hidden="true"/>
            <Spark points={s.points} color="currentColor" />
            <span className="v" style={{ fontSize: 18 }}>
              {fmt1(s.first)} → <span className={s.key === top.key ? 'red' : undefined}><AnimatedMark value={s.last} format={fmt1} selector=".season-line" sample={t => s.points[Math.round(t * (s.points.length - 1))].value}/></span>
            </span>
          </div>
        ))}
      </div>
      <p className="small s-foot">Each square is a tournament, oldest on the left. Content and style are out of 40, strategy out of 20.</p>
    </div>
  );
}

export function LeagueSlide({ slide }) {
  const { season, school, points, schoolTotal, schoolRank, schools, entries } = slide.data;
  const highest = Math.max(...entries.map(e => e.points));
  const share = schoolTotal > 0 ? Math.round((100 * points) / schoolTotal) : null;
  return (
    <div className="s" style={{ "--entries": entries.length }}>
      <p className="eyebrow rise">For {school} you earned</p>
      <div className="hero-num rise d1">
        <span className="big-num"><AnimatedMark value={points} format={fmtMark} sample={t => entries.slice(0, Math.floor(t * entries.length)).reduce((sum, entry) => sum + entry.points, 0)}/></span>
        <span className="unit">league pts</span>
      </div>
      <p className="body rise d2" style={{ marginTop: 8 }}>
        {share != null && <>That’s <b className="red-ink">{share}%</b> of the school’s {fmtMark(schoolTotal)}. </>}
        {school} finished {ordinal(schoolRank)} of {schools} in the {season} Schools League.
      </p>
      <div className="league-board" style={{ "--entries": entries.length }}>
        {entries.map((e, i) => (
          <div key={i} className="league-stamp" style={{ "--stamp": i }}>
            <span className="pin" aria-hidden="true"/>
            <b>{e.tournament ? tournamentShort(e.tournament) : e.label}</b>
            {FINISH_LABEL[e.finish] && <span>{FINISH_LABEL[e.finish]}</span>}
            <strong>+{fmtMark(e.points)}</strong>
            {e.finish && e.points === highest && <Medal finish={e.finish}/>}
          </div>
        ))}
      </div>
      <p className="small s-foot">Knockout points from the out-rounds your team reached. Hosting points belong to the school.</p>
    </div>
  );
}

// Pixel silhouettes in a 12 by 12 grid on the flag.
const themeIcons = {
  economics: 'M0 7h3v5H0zM4 4h3v8H4zM8 1h3v11H8z',
  education: 'M0 2h4v1h1v8H4v-1H0zM7 3h1V2h4v8H8v1H7z',
  politics: 'M5 0h2v1h2v1h2v1h1v2H0V3h1V2h2V1h2zM1 6h2v4H1zM5 6h2v4H5zM9 6h2v4H9zM0 11h12v1H0z',
  technology: 'M2 2h8v7H2zM4 4v3h4V4zM0 10h12v2H0z',
  environment: 'M5 0h2v1h2v2h1v2h1v3H7v4H5V8H1V5h1V3h1V1h2z',
  transport: 'M2 1h8v1h1v8h-1v2H8v-2H4v2H2v-2H1V2h1zM3 3v3h6V3zM3 7v1h1V7zM8 7v1h1V7z',
  healthcare: 'M4 0h4v4h4v4H8v4H4V8H0V4h4z',
  'international relations': 'M3 0h6v1h2v2h1v6h-1v2H9v1H3v-1H1V9H0V3h1V1h2zM5 1v4h2V1zM5 7v4h2V7zM1 5v2h3V5zM8 5v2h3V5z',
  justice: 'M5 0h2v2h5v1H7v7h3v2H2v-2h3V3H0V2h5zM1 4h1v2h1v2H0V6h1zM10 4h1v2h1v2H9V6h1z',
  sport: 'M3 0h6v1h2v2h1v6h-1v2H9v1H3v-1H1V9H0V3h1V1h2zM4 4v4h4V4zM2 2v2h2V2zM8 8v2h2V8z',
};

export function ThemeSlide({ slide }) {
  const { top } = slide.data;
  const icon = themeIcons[top[0].label.toLowerCase()];
  const initial = Array.from(top[0].label)[0].toUpperCase();
  return (
    <div className="s">
      <p className="eyebrow">Top themes by win rate</p>
      <div className="theme-leader">
      <div className="theme-banner rise d2">
        <svg viewBox="0 0 64 56" shapeRendering="crispEdges" aria-hidden="true">
          <path fill="#6e3351" d="M1 52h62v2H1zM6 48h52v3H6z"/>
          <path fill="#ffca5b" d="M23 2h5v4h-5zM24 6h3v40h-3zM17 46h17v3H17z"/>
          <g className="flag-cloth">
          <path fill="#ffc453" d="M27 7h12v3h12v-2h9v19H49v3H37v-3H27z"/>
          <path fill="#ffe7a4" d="M27 7h12v3h12v-2h9v3h-9v2H39v-3H27z"/>
          {icon ? (
            <path d={icon} transform="translate(37 12)" fill="#39233b" fillRule="evenodd"/>
          ) : (
            <text x="43" y="23" textAnchor="middle" fontSize="14" fill="#39233b">{initial}</text>
          )}
          </g>
          <path fill="#ffca5b" d="M9 9h2v3h3v2h-3v3H9v-3H6v-2h3zM53 34h2v3h3v2h-3v3h-2v-3h-3v-2h3z"/>
        </svg>
        <Student pose={2}/>
      </div>
        <div>
          <h2 className="headline">{top[0].label}</h2>
          <span className="big-num">{top[0].percent}%</span>
        </div>
      </div>
      <ol className="theme-ranks" start={2}>
        {top.slice(1).map((theme, i) => (
          <li key={theme.label}>
            <span>{i + 2}. {theme.label}</span>
            <strong>{theme.percent}%</strong>
          </li>
        ))}
      </ol>
    </div>
  );
}
