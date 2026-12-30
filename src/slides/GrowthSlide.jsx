import { NumberText } from '../ui/NumberText';
import { fmt1, signed } from '../utils/format';
import { EvolvedSkill } from '../ui/SkillEvolution';
import './growth.css';

function PixelArrow() {
  return (
    <span className="growth-arrow" aria-hidden="true">
      <i className="arrow-shaft"/>
      <i className="arrow-tip"/>
    </span>
  );
}

// The reels start at the first mark and turn in the direction of the change.
// Keep the decimal point and unchanged digits still.
function ScoreReels({ first, last }) {
  const start = fmt1(first);
  const end = fmt1(last);
  const width = Math.max(start.length, end.length);
  const direction = last < first ? -1 : 1;
  return (
    <span className="growth-after" aria-hidden="true">
      {[...end.padStart(width)].map((digit, i) => {
        if (digit === '.') return <span key={i}>.</span>;
        const from = start.padStart(width)[i];
        const steps = ((Number(digit) - Number(from)) * direction + 10) % 10;
        const reel = [from];
        for (let j = 1; j < steps; j++) reel.push((Number(from) + direction * j + 10) % 10);
        if (digit !== from) reel.push(digit);
        return (
          <span className="growth-window" key={i}>
            <span className="growth-reel" style={{ '--spin': (520 + i * 80) + 'ms' }}>
              {reel.map((value, j) => <span key={j}>{value}</span>)}
            </span>
          </span>
        );
      })}
    </span>
  );
}

export function GrowthSlide({ slide }) {
  const { series, top, from, to, mode = 'growth', best } = slide.data;
  const grew = mode === 'growth';
  const snapshot = mode === 'starting' || (mode === 'best' && best);
  const title = mode === 'starting' ? 'Your starting point' : mode === 'steady' ? 'Holding your ground' : mode === 'best' && best ? 'Your strongest showing' : mode === 'best' ? 'Your season' : 'Season growth';
  const shown = mode === 'best' && best ? best.series : series;
  return (
    <div className="s season-growth" data-season={mode}>
      {slide.data.preview && <span className="season-preview-label">Demo scenario</span>}
      <h2 className="headline">{title}</h2>
      <p className="growth-route">
        {snapshot ? <span className="growth-single-tournament">{mode === 'best' ? best.tournament : from}</span> : <>
          <span>{from}</span><PixelArrow/><span className="sr-only"> to </span><span>{to}</span>
        </>}
      </p>
      <div className="growth-comparisons">
        {shown.map((s, i) => (
          <section key={s.key} className={`growth-row growth-${s.key}`}
            data-best={grew && s.key === top.key} style={{ '--stagger': i * 150 + 'ms' }}>
            <h3>
              <span aria-hidden="true"><EvolvedSkill skill={s.key}/></span>
              {s.label}
            </h3>
            <span className="sr-only">{snapshot ? fmt1(s.value ?? s.first) : fmt1(s.first) + ' to ' + fmt1(s.last)} out of {s.scale}</span>
            <div className="growth-scores" aria-hidden="true">
              {snapshot ? <span className="growth-snapshot">{fmt1(s.value ?? s.first)}</span> : <>
                <span className="growth-before">{fmt1(s.first)}</span>
                <PixelArrow/>
                <ScoreReels first={s.first} last={s.last}/>
              </>}
            </div>
          </section>
        ))}
      </div>
      {grew && (
        <div className="growth-award">
          <svg aria-hidden="true" viewBox="0 0 13 13" fill="currentColor" shapeRendering="crispEdges">
            <path d="M6 0h1v2h1v2h5v1h-1v1h-1v1h-1v2h1v3H9v-1H8v-1H5v1H4v1H2V9h1V7H2V6H1V5H0V4h5V2h1z"/>
          </svg>
          {top.label} grew the most <b>{signed(top.last - top.first)}</b>
        </div>
      )}
      {mode === 'steady' && <p className="body growth-context">You maintained your level across the season.</p>}
      {mode === 'starting' && <p className="body growth-context">Your first tournament. A season starts here.</p>}
      {mode === 'best' && best && <p className="body growth-context">Your best tournament average <NumberText>{fmt1(best.average)}</NumberText></p>}
    </div>
  );
}
