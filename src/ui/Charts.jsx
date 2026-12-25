import { useLayoutEffect, useRef, useState } from 'react';
// Small, data-honest charts in the Council Red style: square cells, flat bars, stepped lines.

/** A grid of squares: `groups` = [{count, color, label}], drawn in order. */
export function CellGrid({ groups, columns = 12, gap = 4, label, animate = true }) {
  const cells = groups.flatMap((g, gi) => Array.from({ length: g.count }, (_, i) => ({ color: g.color, key: `${gi}-${i}` })));
  return (
    <div
      role="img"
      aria-label={label}
      style={{ display: 'grid', gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gap }}
    >
      {cells.map((c, i) => (
        <span
          key={c.key}
          className={animate ? 'pop' : undefined}
          style={{ aspectRatio: '1', background: c.color, animationDelay: animate ? `${0.2 + i * 0.03}s` : undefined }}
        />
      ))}
    </div>
  );
}

/** Horizontal bar out of `max`, with an optional tick for the field average. */
export function MeterBar({ value, max, mark, color = 'var(--red)', height = 14, delay = 0, label }) {
  const pct = (v) => `${Math.max(0, Math.min(100, (v / max) * 100))}%`;
  return (
    <div role="img" aria-label={label} style={{ position: 'relative', height, background: 'var(--line)' }}>
      <div className="grow" style={{ width: pct(value ?? 0), height: '100%', background: color, animationDelay: `${delay}s` }} />
      {mark != null && (
        <div
          aria-hidden="true"
          style={{ position: 'absolute', left: pct(mark), top: -5, bottom: -5, width: 2, background: 'var(--white)', marginLeft: -1 }}
        />
      )}
    </div>
  );
}

/** A row of 20 segments showing a percentile (0-100), the segment you sit in is red. */
export function PercentileStrip({ value, label }) {
  const filled = Math.round((value / 100) * 20);
  return (
    <div role="img" aria-label={label} style={{ display: 'grid', position: 'relative', gridTemplateColumns: 'repeat(20, minmax(0, 1fr))', gap: 2, height: 12 }}>
      {Array.from({ length: 20 }, (_, i) => (
        <span key={i} style={{ background: i < filled - 1 ? 'var(--edge)' : 'var(--grid)' }} />
      ))}
      {filled > 0 && <span data-marker="" style={{ position: "absolute", left: (filled - 0.5) * 5 + "%", width: 6, height: 16, background: "var(--red)", transform: "translate(-50%, -2px)" }}/>}
    </div>
  );
}

/**
 * Stepped line chart over a few points: [{label, value}] left to right.
 * Square markers; the last point red. Labels under each point.
 */
export function StepChart({ onInspect, points, min, max, height = 200, label, format = (v) => v.toFixed(1) }) {
  const W = 320;
  const H = height;
  const padT = 22;
  const padB = 34;
  const lo = min ?? Math.floor(Math.min(...points.map((p) => p.value)) - 1);
  const hi = max ?? Math.ceil(Math.max(...points.map((p) => p.value)) + 1);
  const n = points.length;
  const x = (i) => (n === 1 ? W / 2 : 14 + (i * (W - 28)) / (n - 1));
  const y = (v) => padT + (1 - (v - lo) / (hi - lo || 1)) * (H - padT - padB);
  let d = '';
  const distances = [0];
  points.forEach((p, i) => {
    if (i === 0) d += `M${x(i)} ${y(p.value)}`;
    else {
      const mid = (x(i - 1) + x(i)) / 2;
      distances.push(distances[i - 1] + x(i) - x(i - 1) + Math.abs(y(p.value) - y(points[i - 1].value)));
      d += ` H${mid} V${y(p.value)} H${x(i)}`;
    }
  });
  const svg = useRef(null);
  const [selected, setSelected] = useState(null);
  const [playing, setPlaying] = useState(null);
  const length = distances.at(-1);
  const labels = new Set(Array.from({ length: 5 }, (_, i) => {
    const index = i * (n - 1) / 4;
    return i < 2 ? Math.floor(index) : Math.ceil(index);
  }));


  useLayoutEffect(() => {
    const path = svg.current.querySelector('.step-line');
    const clock = path.getAnimations().find(a => a.animationName === 'trace');
    if (!clock || selected != null) return;
    const arrivals = [...svg.current.querySelectorAll(".step-point")].map(node => parseFloat(node.style.animationDelay));
    let frame;
    function draw() {
      const t = (Number(clock.currentTime) - 420) / 1550;
      if (t >= 1 || clock.playState === 'idle') {
        setPlaying(null);
        return;
      }
      if (t >= 0) {
        const index = Math.max(0, arrivals.findLastIndex(delay => delay <= Number(clock.currentTime) / 1000));
        setPlaying(index);
      }
      frame = requestAnimationFrame(draw);
    }
    draw();
    return () => cancelAnimationFrame(frame);
  }, [selected, points]);

  function inspect(index) {
    setSelected(Math.max(0, Math.min(n - 1, index)));
    setPlaying(null);
    onInspect();
  }
  function scrub(event) {
    const rect = svg.current.getBoundingClientRect();
    const pos = (event.clientX - rect.left) * W / rect.width;
    inspect(Math.round((pos - 14) * (n - 1) / (W - 28)));
  }

  const active = selected ?? playing;
  return (
    <div className="score-chart" data-inspecting={selected != null}
      role="slider" tabIndex={0} aria-label={label} aria-valuemin={1} aria-valuemax={n}
      aria-valuenow={(active ?? n - 1) + 1}
      aria-valuetext={points[active ?? n - 1].label + ' ' + format(points[active ?? n - 1].value)}
      onPointerDown={event => {
        event.stopPropagation();
        event.currentTarget.setPointerCapture(event.pointerId);
        scrub(event);
      }}
      onPointerMove={event => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) scrub(event);
      }}
      onPointerUp={event => event.stopPropagation()}
      onKeyDown={event => {
        const index = active ?? n - 1;
        const keys = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: n - 1 };
        if (event.key in keys) {
          event.preventDefault();
          event.stopPropagation();
          inspect(keys[event.key]);
        } else if (event.key === 'Escape') setSelected(null);
      }}>
      <div className="score-readout" aria-hidden="true">
        {active != null && <span style={{ left: `clamp(22%, ${x(active) / W * 100}%, 78%)` }}>
          {points[active].label} <b>{format(points[active].value)}</b>
        </span>}
      </div>
      <svg ref={svg} viewBox={`0 0 ${W} ${H}`} width="100%" aria-hidden="true" shapeRendering="crispEdges">
        {[0, 0.5, 1].map(t => (
          <line key={t} x1="0" x2={W} y1={padT + t * (H - padT - padB)} y2={padT + t * (H - padT - padB)} stroke="var(--line)" />
        ))}
        <path className="step-line" pathLength="1" d={d} fill="none" stroke="var(--red)" strokeWidth="4" />
        {n > 1 && <path className="score-pixel" d={d} pathLength="1" fill="none" stroke="#ffde81" strokeWidth="7" strokeLinecap="square"/>}
        {points.map((p, i) => {
          const last = i === n - 1;
          const anchor = i === 0 ? 'start' : last ? 'end' : 'middle';
          return (
            <g key={i} className="step-point" style={{ animationDelay: `${0.42 + distances[i] * 1.55 / (length || 1)}s` }}>
              <rect className="score-marker" x={x(i) - 5} y={y(p.value) - 5} width="10" height="10" fill={active === i ? 'var(--gold)' : 'var(--white)'} stroke="var(--black)" strokeWidth="2" />
              {active == null && (i === 0 || last) && <text x={x(i)} y={y(p.value) - 12} textAnchor="middle" fill="var(--white)" style={{ font: '700 13px var(--font-display)' }}>
                {format(p.value)}
              </text>}
              {labels.has(i) && <text x={x(i)} y={H - 12} textAnchor={anchor} fill="var(--dim)" style={{ font: '500 11px var(--font-body)' }}>
                {p.label.length > 7 ? p.label.slice(0, 6) + '…' : p.label}
              </text>}
            </g>
          );
        })}
      </svg>
    </div>
  );
}