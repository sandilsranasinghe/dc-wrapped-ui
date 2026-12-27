import { useLayoutEffect, useRef } from 'react';
import { RankNumber } from '../ui/RankNumber';
import { CellGrid, PercentileStrip, StepChart } from '../ui/Charts';
import { PixelScene, Medal, Student } from '../ui/Arcade';

import {
  FINISH_LABEL, fmt1, ordinal, plural, roundLabel, signed, topShare, tournamentShort,
} from '../utils/format';

export function WelcomeSlide({ slide }) {
  const { firstName, school, tournaments, rounds } = slide.data;
  return (
    <div className="s" style={{ position: 'relative' }}>
      <PixelScene/>
      <p className="eyebrow rise">Your 2026 season is in.</p>
      <h1 className="headline rise d1" style={{ fontSize: 'clamp(44px, 14vw, 56px)', marginTop: 10 }}>
        Ayubowan,<br /><span className="red">{Array.from(firstName + ".").map((letter, i) => <span key={i} style={{ animationDelay: (0.3 + i * 0.07) + "s" }}>{letter}</span>)}</span>
      </h1>
      {school && <p className="body rise d2" style={{ marginTop: 16 }}>{school}</p>}
      <div className="split rise d3" style={{ marginTop: 32, maxWidth: 260, position: 'relative' }}>
        <div><div className="px" style={{ fontSize: 40 }}>{tournaments}</div><div className="small">{tournaments === 1 ? 'tournament' : 'tournaments'}</div></div>
        <div><div className="px" style={{ fontSize: 40 }}>{rounds}</div><div className="small">rounds</div></div>
      </div>
      <p className="body s-foot rise d4" style={{ position: 'relative', maxWidth: 220 }}>
        The tab room remembers. <span className="advance-hint" aria-hidden="true">▸</span>
      </p>
    </div>
  );
}

export function RoundsSlide({ slide }) {
  const root = useRef(null);
  const total = slide.data.prelims + slide.data.elims;
  useLayoutEffect(() => {
    const container = root.current;
    const section = container.closest('.slide-area');
    if (section.parentElement.querySelector('.progress.paused') || document.documentElement.classList.contains('still')
      || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cells = container.querySelectorAll('.pop');
    const counter = container.querySelector('.big-num');
    const marker = container.querySelector('[data-marker]');
    const animations = [];
    const duration = Math.min(1100, total * 48);
    const delay = section.dataset.effect === 'handoff' ? 285 : 100;
    const comparison = container.querySelector('.activity-pct');
    counter.textContent = '0';
    if (comparison) comparison.textContent = '0%';
    cells.forEach((cell, i) => {
      animations.push(cell.animate([
        { transform: 'scale(.32)', opacity: 0 },
        { transform: 'none', opacity: 1 },
      ], { delay: delay + i * duration / total, duration: 300, fill: 'backwards', easing: 'ease-out' }));
    });
    if (marker) {
      animations.push(marker.animate([{ left: '0%' }, { left: marker.style.left }], {
        duration: 650, delay: delay + duration, easing: 'ease-out', fill: 'backwards',
      }));
    }
    let frame;
    let elapsed = 0;
    let last = performance.now();
    function count(now) {
      const paused = section.parentElement.querySelector('.progress.paused');
      for (const animation of animations) {
        if (paused && animation.playState === 'running') animation.pause();
        if (!paused && animation.playState === 'paused') animation.play();
      }
      if (!paused) elapsed += now - last;
      last = now;
      counter.textContent = Math.min(total, Math.max(0, Math.floor((elapsed - delay - 140) * total / duration) + 1)) || '0';
      if (comparison) {
        const t = Math.min(1, Math.max(0, (elapsed - delay - duration) / 650));
        comparison.textContent = Math.round(slide.data.percentile * (1 - (1 - t) ** 2)) + '%';
      }
      if (elapsed < delay + duration + 700) frame = requestAnimationFrame(count);
    }
    if (total) frame = requestAnimationFrame(count);
    return () => {
      cancelAnimationFrame(frame);
      animations.forEach(animation => animation.cancel());
      counter.textContent = total;
    };
  }, [total, slide.data.percentile]);
  const { prelims, elims, tournaments, percentile, field } = slide.data;
  return (
    <div className="s" ref={root}>
      <p className="eyebrow rise">This season you debated</p>
      <div className="hero-num rise d1">
        <span className="big-num" style={{ minWidth: String(prelims + elims).length * .48 + 'em', textAlign: 'center' }}>{prelims + elims}</span>
        <span className="unit">rounds</span>
      </div>
      <div style={{ marginTop: 28 }}>
        <CellGrid
          groups={[{ count: prelims, color: 'var(--white)' }, { count: elims, color: 'var(--red)' }]}
          label={`${prelims} prelims in white and ${elims} out-rounds in red`}
        />
      </div>
      <div className="legend" style={{ marginTop: 12 }}>
        <span><span className="sw" style={{ background: 'var(--white)' }} />{prelims} prelims</span>
        <span><span className="sw" style={{ background: 'var(--red)' }} />{plural(elims, 'out-round')}</span>
        <span>{plural(tournaments, 'tournament')}</span>
      </div>
      {percentile != null && (
        <div className="s-foot rise d4" style={{ borderTop: '1px solid var(--line)', paddingTop: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <span className="body">You outpaced</span>
            <span className="activity-pct red">{Math.round(percentile)}%</span>
          </div>
          <PercentileStrip value={percentile} label={`More active than ${Math.round(percentile)}% of debaters`} />
          <span className="small">of the {field} debaters on the 2026 circuit</span>
        </div>
      )}
    </div>
  );
}

function MinuteDrums({ total }) {
  const ref = useRef(null);
  const digits = String(total);
  useLayoutEffect(() => {
    const counter = ref.current;
    const section = counter.closest('.slide-area');
    const paused = () => section.parentElement.querySelector('.progress.paused');
    const cells = [...section.querySelectorAll('.pop')];
    if (!cells.length) return;
    const reels = [...counter.querySelectorAll('.minute-reel')];
    const rows = Math.ceil(cells.length / 14);
    const grid = cells[0].parentElement;
    const top = grid.getBoundingClientRect().top;
    // Each letter marks one piece. Play the patterns from the bottom up.
    const patterns = [
      ['AAAB', 'CABB', 'CCDB', 'CDDD'],
      ['AB', 'AB', 'AB', 'AB'],
      ['AA', 'AB', 'AB', 'BB'],
      ['AA', 'AA', 'BB', 'BB'],
    ];
    const pieces = [];
    for (let bottom = rows; bottom > 0; bottom -= 4) {
      const band = [];
      for (let col = 0; col < 14;) {
        const pattern = col < 8 ? patterns[0] : patterns[1 + (col / 2 + bottom) % 3];
        const groups = new Map();
        pattern.forEach((line, y) => {
          const row = bottom - 4 + y;
          if (row < 0) return;
          Array.from(line).forEach((letter, x) => {
            const cell = cells[row * 14 + col + x];
            if (!cell) return;
            if (!groups.has(letter)) groups.set(letter, []);
            groups.get(letter).push(cell);
          });
        });
        band.push([...groups.values()].reverse());
        col += pattern[0].length;
      }
      for (let i = 0; i < 4; i++) {
        for (const group of band) if (group[i]) pieces.push(group[i]);
      }
    }
    // Adjacent cells share a faint seam. The exposed edges carry the light.
    pieces.forEach(piece => {
      const positions = new Set(piece.map(cell => cells.indexOf(cell)));
      piece.forEach(cell => {
        const index = cells.indexOf(cell);
        const left = index % 14 > 0 && positions.has(index - 1);
        const right = index % 14 < 13 && positions.has(index + 1);
        cell.style.setProperty('--edge-top', positions.has(index - 14) ? '0px' : '1px');
        cell.style.setProperty('--edge-left', left ? '0px' : '1px');
        cell.style.setProperty('--edge-right', right ? '0px' : '-2px');
        cell.style.setProperty('--edge-bottom', positions.has(index + 14) ? '0px' : '-2px');
      });
    });
    if (paused() || section.dataset.motion !== 'true') return;

    const startDelay = section.dataset.effect === 'handoff' ? 430 : 120;
    const drops = pieces.flatMap((piece, index) => {
      const bottom = Math.max(...piece.map(cell => cell.getBoundingClientRect().bottom));
      const last = index === pieces.length - 1;
      const beat = index < 2 ? index * 290
        : last ? 2630 : 530 + (index - 2) * 1840 / Math.max(1, pieces.length - 3);
      const delay = startDelay + beat;
      const duration = last ? 420 : 360;
      const fall = 'translateY(' + (top - bottom - 2) + 'px)';
      return piece.map(cell => {
        const animation = cell.animate([
          { transform: fall, opacity: 0, offset: 0 },
          { transform: fall, opacity: 1, offset: .025, easing: 'cubic-bezier(.42,0,.85,.65)' },
          { transform: 'translateY(0)', opacity: 1, offset: .78 },
          { transform: 'translateY(1px)', filter: 'brightness(1.14)', offset: .86 },
          { transform: 'translateY(0)', filter: 'brightness(1)', offset: 1 },
        ], { delay, duration, fill: 'backwards' });
        return { animation, landing: delay + duration * .78 };
      });
    }).sort((a, b) => a.landing - b.landing);
    const finalLanding = drops.at(-1).landing;
    const lock = grid.animate([
      { filter: 'brightness(1)' },
      { filter: 'brightness(1.12)', offset: .3 },
      { filter: 'brightness(1)' },
    ], { delay: finalLanding, duration: 170, fill: 'backwards' });
    const settle = counter.animate([
      { transform: 'translateY(0)' },
      { transform: 'translateY(1px)', offset: .35 },
      { transform: 'translateY(0)' },
    ], { delay: finalLanding, duration: 120, fill: 'backwards' });

    let frame;
    let landed = 0;
    const clock = drops.at(-1).animation;
    function render() {
      const time = Number(clock.currentTime);
      const freeze = paused();
      for (const animation of [...drops.map(drop => drop.animation), lock, settle]) {
        if (freeze && animation.playState === 'running') animation.pause();
        if (!freeze && animation.playState === 'paused') animation.play();
      }
      while (landed < drops.length && drops[landed].landing <= time) landed++;
      const next = drops[landed]?.landing ?? time;
      const size = drops.slice(landed, landed + 4).filter(drop => drop.landing === next).length;
      const progress = Math.min(total, landed + Math.max(0, 1 - (next - time) / 50) * size);
      reels.forEach((reel, i) => {
        const place = 10 ** (reels.length - i - 1);
        const digit = Math.floor(progress / place) % 10;
        const roll = Math.max(0, progress % place - place + 1);
        reel.style.transform = 'translateY(-' + (digit + roll) * 100 / 11 + '%)';
      });
      if (lock.playState !== 'finished' && clock.playState !== 'idle') frame = requestAnimationFrame(render);
      else reels.forEach(reel => reel.style.removeProperty('transform'));
    }
    render();
    return () => {
      cancelAnimationFrame(frame);
      drops.forEach(({ animation }) => animation.cancel());
      lock.cancel();
      settle.cancel();
    };
  }, [total]);

  return <span className="big-num minute-drums" ref={ref} aria-label={total + ' minutes'}>
    {Array.from(digits, (digit, i) => <span className="minute-slot" key={i} aria-hidden="true">
      <span className="minute-reel" style={{ '--digit': digit }}>
        {Array.from({ length: 11 }, (_, n) => <span key={n}>{n % 10}</span>)}
      </span>
    </span>)}
  </span>;
}
export function MinutesSlide({ slide }) {
  const { prelim, elim, total, speeches } = slide.data;
  const hours = Math.floor(total / 60);
  const mins = total % 60;
  return (
    <div className="s">
      <p className="eyebrow rise">At the podium you spoke for</p>
      <div className="hero-num rise d1">
        <MinuteDrums total={total}/>
        <span className="unit">min</span>
      </div>
      <p className="body minute-total" style={{ marginTop: 8 }}>
        That’s {hours > 0 ? `${plural(hours, 'hour')} ${mins ? `${mins} min` : ''}` : `${mins} min`} across {plural(speeches, 'speech', 'speeches')}.
      </p>
      <div className="minute-grid">
        <CellGrid
          columns={14}
          gap={1}
          groups={[{ count: prelim, color: '#e8d9b7' }, { count: elim, color: '#dc3549' }]}
          label={`${prelim} minutes in prelims, ${elim} in out-rounds`}
        />
      </div>
      <div className="legend s-foot">
        <span><span className="sw" style={{ background: '#e8d9b7' }} />{prelim} min in prelims</span>
        {elim > 0 && <span><span className="sw" style={{ background: '#dc3549' }} />{elim} in out-rounds</span>}
      </div>
      <p className="small" style={{ marginTop: 8 }}>One block per minute. Main speeches count for 7 minutes, replies for 4.</p>
    </div>
  );
}

export function WinRateSlide({ slide }) {
  const { prelim, elim, sides, percentile } = slide.data;
  const prop = sides.prop;
  const opp = sides.opp;
  const better = prop.rate != null && opp.rate != null && prop.rate !== opp.rate ? (prop.rate > opp.rate ? 'Proposition' : 'Opposition') : null;
  return (
    <div className="s ballot-story">
      <div className="paper-wrap"><article className="ballot">
        <header>Preliminary rounds
          <svg viewBox="0 0 20 20" width="30" aria-hidden="true" shapeRendering="crispEdges">
            <path fill="#c82236" d="M3 13h2v-2h2V9h2V7h2V5h2V3h2V1h4v4h-2v2h-2v2h-2v2h-2v2H9v2H7v2H3Z"/>
            <path fill="#392338" d="M1 16h3v3H1zM14 4h2v2h-2zM12 6h2v2h-2z"/>
          </svg>
        </header>
        <div className="ballot-rate">
          <span className="big-num">{Math.round(prelim.rate)}<small>%</small></span>
          <span>of prelims won</span>
        </div>
        <div className="ink-area">
          <div className="impression">
            <svg viewBox="0 0 12 10" width="16" aria-hidden="true"><path fill="currentColor" d="M0 4h3v2h2V4h2V2h2V0h3v3h-2v2H8v2H6v2H3V7H0z"/></svg>
            {prelim.wins} {prelim.wins === 1 ? 'win' : 'wins'} / {prelim.wins + prelim.losses} prelims
          </div>
          <div className="rubber-stamp" aria-hidden="true"/>
        </div>
        <div className="ballot-strips">
          {Object.entries({ Proposition: prop, Opposition: opp }).map(([name, side]) => (
            <div key={name}>
              <span className={better === name ? 'stronger' : ''}>{name}</span>
              <b>{side.wins}–{side.losses}</b>
            </div>
          ))}
        </div>
      </article></div>
      {percentile != null && <p className="body">A better record than <b className="red-ink">{Math.round(percentile)}%</b> of the circuit.</p>}
      {better && <p className="small rise d4" style={{ marginTop: 10 }}>You’re stronger on {better}.</p>}
      {elim.wins + elim.losses > 0 && (
        <div className="stat-row rise d5">
          <span className="k">Out-rounds</span>
          <span className="v">{elim.wins}–{elim.losses}</span>
        </div>
      )}
    </div>
  );
}

const LADDER = ['octo', 'quarter', 'semi', 'finalist', 'champion'];
const LADDER_LABEL = { octo: 'Octo', quarter: 'Quarter', semi: 'Semi', finalist: 'Final', champion: 'Win' };

function Climber({ reached }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const runner = ref.current;
    const stairs = runner.closest('.stairs');

    const steps = [...stairs.querySelectorAll('.block')].slice(0, reached + 1);
    const end = steps[reached];
    runner.style.bottom = (runner.parentElement.offsetHeight - end.offsetTop) + "px";
    if (!stairs.closest('.slide-area').matches('[data-motion="true"]')) return;
    const duration = reached * 360 + 360;
    const frames = [];
    const pose = (time, x, y, bend = 0) => {
      frames.push({
        offset: time / duration,
        transform: 'translate(' + x + 'px,' + y + 'px) scaleY(' + (1 - bend / runner.offsetHeight) + ')',
      });
    };
    const position = step => ({
      x: step.parentElement.offsetLeft - end.parentElement.offsetLeft + (step.offsetWidth - end.offsetWidth) / 2,
      y: end.offsetHeight - step.offsetHeight,
    });
    const first = position(steps[0]);
    pose(0, first.x, first.y);
    pose(260, first.x, first.y);
    for (let i = 1; i <= reached; i++) {
      const from = position(steps[i - 1]);
      const to = position(steps[i]);
      const start = 260 + (i - 1) * 360;
      const distance = to.x - from.x;
      pose(start + 55, from.x + distance * .16, from.y, 1);
      pose(start + 125, from.x + distance * .36, from.y + (to.y - from.y) * .62);
      pose(start + 205, from.x + distance * .65, to.y - 3);
      pose(start + 255, from.x + distance * .87, to.y);
      pose(start + 285, to.x, to.y, i === reached ? 3 : 2);
      pose(start + 360, to.x, to.y);
    }
    const delay = stairs.closest('.slide-area').dataset.effect === 'handoff' ? 360 : 0;
    const walk = runner.animate(frames, { duration, delay, fill: 'backwards' });
    const pause = () => {
      if (walk.playState === 'finished') return;
      if (stairs.closest('.stage').querySelector('.progress.paused')) walk.pause();
      else walk.play();
    };
    const observer = new MutationObserver(pause);
    observer.observe(stairs.closest('.stage').querySelector('.progress'), { attributes: true, attributeFilter: ['class'] });
    return () => { observer.disconnect(); walk.cancel(); };
  }, [reached]);
  return <span ref={ref} className="climber"><Student/></span>;
}
export function FurthestSlide({ slide }) {
  const { finishes, furthest } = slide.data;
  if (!furthest || furthest === 'broke') {
    const broke = finishes.length;
    return (
      <div className="s">
        <p className="eyebrow rise">Out-rounds</p>
        <h2 className="headline rise d1" style={{ marginTop: 10 }}>
          {broke ? `You broke ${broke === 1 ? 'once' : `${broke} times`}.` : 'No breaks. Yet.'}
        </h2>
        <p className="body rise d2" style={{ marginTop: 16 }}>
          {broke
            ? 'Every break is a seat at the table most teams never get.'
            : 'Breaking is the hardest step on the circuit. Every prelim this year counts towards the next one.'}
        </p>
      </div>
    );
  }
  const reached = LADDER.indexOf(furthest);

  const at = finishes.filter((f) => f.finish === furthest).map((f) => tournamentShort(f.tournament));
  return (
    <div className="s">
      <p className="eyebrow rise">You went as far as the</p>
      <h2 className="headline rise d1" style={{ marginTop: 8, fontSize: 'clamp(40px, 13vw, 52px)' }}>
        {FINISH_LABEL[furthest]}
      </h2>
      <p className="body rise d2" style={{ marginTop: 8 }}>at {at.join(', ')}</p>
      <div className="stairs" style={{ marginTop: 28, height: 170, "--arrival": (reached * 360 + 380) + "ms" }} role="img" aria-label={`Out-round ladder up to the ${FINISH_LABEL[furthest]}`}>
        {LADDER.map((step, i) => (
          <div key={step} className="step">
            <div
              className={`block pop ${i < reached ? 'reached' : i === reached ? 'best' : 'ahead'}`}
              style={{ height: 30 + i * 26, "--step-delay": Math.max(0, i * 360 - 160) + "ms" }}
            />
            {i === reached && <Climber reached={reached}/>}<span className="lab">{LADDER_LABEL[step]}</span>
          </div>
        ))}
      </div>
      <div className="s-foot rise d4" style={{ display: 'flex', gap: 14, alignItems: 'center', "--arrival": (reached * 360 + 380) + "ms" }}>
        <Medal finish={furthest}/>
        <div className="stat-rows" style={{ flex: 1 }}>
          {finishes.slice(0, 3).map((f) => (
            <div key={f.tournament.id} className="stat-row" style={{ padding: '6px 0' }}>
              <span className="k" style={{ fontSize: 14 }}>{tournamentShort(f.tournament)}</span>
              <span className="v" style={{ fontSize: 16 }}>{FINISH_LABEL[f.finish]}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function RankSlide({ slide }) {
  const { rank, ranked, average, fieldMean, percentile } = slide.data;
  const pct = percentile ?? (ranked ? 100 * (1 - (rank - 1) / ranked) : null);
  return (
    <div className="s">
      <p className="eyebrow rise">You ranked</p>
      <div className="hero-num rise d1">
        <span className="big-num"><RankNumber value={rank} start={ranked}/></span>
      </div>
      <p className="body rise d2" style={{ marginTop: 8 }}>
        out of {ranked} speakers{pct != null && <> · <b className="red-ink">top {topShare(pct)}%</b></>}
      </p>
      {pct != null && (
        <div className="rise d3" style={{ marginTop: 28 }}>
          <div className="rank-track" role="img" aria-label={`Ranked ${ordinal(rank)} of ${ranked}`}
            style={{ '--position': (100 * (ranked - rank) / Math.max(1, ranked - 1)) + '%' }}>
            <div className="track-segments" aria-hidden="true">
              {Array.from({ length: 20 }, (_, i) => <i key={i}/>)}
            </div>
            <span className="finish-line" aria-hidden="true"/>
          </div>
          <div className="legend" style={{ marginTop: 8, justifyContent: 'space-between' }}><span>{ordinal(ranked)}</span><span>1st</span></div>
        </div>
      )}
      <div className="stat-rows s-foot rise d4">
        <div className="stat-row"><span className="k">Your average speaker score</span><span className="v">{fmt1(average)}</span></div>
        {fieldMean != null && <div className="stat-row"><span className="k">Circuit average</span><span className="v dim">{fmt1(fieldMean)}</span></div>}
      </div>
    </div>
  );
}

export function ProgressSlide({ slide, actions }) {
  const { points, bestSpeech } = slide.data;
  const change = points[points.length - 1].value - points[0].value;
  const magnitude = fmt1(Math.abs(change));
  return (
    <div className="s">
      <p className="eyebrow rise">First tournament to last</p>
      <div className="hero-num rise d1">
        <span className="big-num" style={{ color: change >= 0 ? 'var(--white)' : 'var(--muted)' }}>{signed(change)}</span>
      </div>
      <p className="body rise d2" style={{ marginTop: 6 }}>
        {Math.abs(change) > 0.4
          ? `Your average ${change > 0 ? 'rose' : 'fell'} by ${magnitude} ${magnitude === '1.0' ? 'point' : 'points'}.`
          : 'You finished close to where you started.'}
      </p>
      <div className="rise d3" style={{ marginTop: 18 }}>
        <StepChart onInspect={actions.onInspect} points={points} label={`Average speaker score per tournament: ${points.map((p) => `${p.label} ${p.value}`).join(', ')}`} />
      </div>
      {bestSpeech && (
        <div className="stat-row s-foot rise d4">
          <span className="k"><span className="speech-star" aria-hidden="true"/>Best speech · {tournamentShort(bestSpeech.tournament)} {roundLabel(bestSpeech.round)}</span>
          <span className="v red">{fmt1(bestSpeech.score)}</span>
        </div>
      )}
    </div>
  );
}
