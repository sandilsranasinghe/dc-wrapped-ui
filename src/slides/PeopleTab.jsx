import { useLayoutEffect, useRef } from 'react';
import './peopleTab.css';

function Portrait({ partner = false }) {
  return <svg viewBox="0 0 32 32" shapeRendering="crispEdges" aria-hidden="true">
    <path fill={partner ? '#663353' : '#264e66'} d="M0 0h32v32H0z"/>
    <path fill={partner ? '#945269' : '#326c7d'} d="M2 3h2v2H2zM26 5h3v2h-3zM5 25h2v2H5zM27 23h2v3h-2z"/>
    <path fill="#251b38" d={partner ? 'M9 5h14v2h3v20H6V9h3z' : 'M9 4h13v2h3v5h-2v10H9v-3H7V8h2z'}/>
    <path fill={partner ? '#bb7658' : '#ecad7a'} d="M10 10h12v10h-2v3h-8v-3h-2z"/>
    <path fill={partner ? '#96523e' : '#cc825c'} d="M10 17h3v3h7v-3h2v3h-2v3h-8v-3h-2z"/>
    <path fill="#251b38" d={partner ? 'M10 8h12v2h2v5h-2v-4h-4V9h-4v3h-4z' : 'M9 7h14v4h-5V9h-3v3h-5z'}/>
    <path fill="#251b38" d="M12 14h2v2h-2zM19 14h2v2h-2z"/>
    <path fill="#ffeac2" d="M13 14h1v1h-1zM20 14h1v1h-1zM14 19h5v1h-5z"/>
    <path fill="#e5def1" d="M10 23h4v2h4v-2h4v2h4v7H6v-7h4z"/>
    <path fill="#fff" d="M10 23h4v2h2v3h-3v-2h-3zM18 23h4v3h-3v2h-3v-3h2z"/>
    <path fill={partner ? '#fe546f' : '#01cbcf'} d="M15 26h2v6h-2z"/>
  </svg>;
}

function Thread({ count }) {
  const path = 'M25 36H5V166H30V174H48V188H76V195H104V199H136V195H164V188H192V174H235V75H217';
  return <svg className="partner-thread" viewBox="0 0 240 230" preserveAspectRatio="none" aria-hidden="true">
    <path className="thread-shadow" d={path} fill="none" stroke="#20122f" strokeWidth="5"/>
    <path className="thread-line" pathLength="1" d={path} fill="none" stroke="#fe546f" strokeWidth="3"/>
    <path d="M22 33h6v6h-6zM214 72h6v6h-6z" fill="#ff9e7d"/>
    {Array.from({length:count}, (_,i) => {
      const x = count === 1 ? 120 : 48 + 144 * i / (count - 1);
      const y = 199 - Math.abs(x - 120) * .16;
      return <g className="thread-tag" key={i} style={{'--tag-delay': (.6 + i * 1.35 / Math.max(1,count))+'s'}}>
        <path d={'M'+x+' '+y+'v9'} stroke="#fe546f" strokeWidth="2"/>
        <rect x={x-6} y={y+8} width="12" height="15" fill="#ffd080"/>
        <path d={'M'+(x-6)+' '+(y+11)+'h12M'+(x-3)+' '+(y+5)+'v5m6-5v5'} stroke="#9d503e" strokeWidth="2"/>
        <path d={'M'+(x-3)+' '+(y+15)+'h3v3h-3z'} fill="#553750"/>
      </g>;
    })}
  </svg>;
}

export function PeopleTab({ slide }) {
  const { speaker, rows } = slide.data;
  const count = rows[0].count;
  const leaders = rows.filter(row => row.count === count);
  const ref = useRef(null);
  useLayoutEffect(() => {
    const section = ref.current.closest('.slide-area');
    if (section.dataset.motion !== 'true') return;
    const clock = section.querySelector('.thread-line').getAnimations()[0];
    if (!clock) return;
    let frame;
    const update = () => {
      const t = clock.effect.getComputedTiming().progress ?? 0;
      ref.current.textContent = Math.round(t * count);
      if (clock.playState === 'finished') ref.current.textContent = count;
      else frame = requestAnimationFrame(update);
    };
    update();
    return () => cancelAnimationFrame(frame);
  }, [count]);
  return <div className="s people-tab partner-story">
    <header className="partner-heading">
      <p className="eyebrow">Same side of the floor</p>
      <h2 className="headline">Your partner{leaders.length > 1 ? 's' : ''}<br/><span className="red">in crime.</span></h2>
    </header>
    <div className="partner-connections">
      {leaders.map(row => <div className="partner-pair" key={row.id}>
        <div className="partner-person partner-you">
          <div className="partner-portrait"><Portrait/></div>
          <span className="partner-role">You</span>
          <h3>{speaker}</h3>
        </div>
        <Thread count={count}/>
        <div className="partner-person partner-them">
          <div className="partner-portrait"><Portrait partner/></div>
          <span className="partner-role">Your partner</span>
          <h3>{row.name}</h3>
        </div>
      </div>)}
    </div>
    <div className="partner-payoff">
      <strong ref={ref}>{count}</strong>
      <p>tournament{count === 1 ? '' : 's'} together{leaders.length > 1 ? ' each' : ''}</p>

    </div>
  </div>;
}
