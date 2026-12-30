import { useLayoutEffect, useRef } from 'react';
import { fmt1 } from '../utils/format';
import './topTournaments.css';

export function TopTournamentsSlide({ slide }) {
  const { entries } = slide.data;
  const board = useRef(null);
  const tied = entries.some((entry, index) => index > 0 && entry.rank === entries[index - 1].rank);
  useLayoutEffect(() => {
    const node = board.current;
    function alignCursor() {
      const rows = [...node.querySelectorAll('li')];
      const bounds = node.getBoundingClientRect();
      const centers = rows.map(row => {
        const rect = row.getBoundingClientRect();
        return rect.top - bounds.top + rect.height / 2 - 5;
      });
      node.style.setProperty('--cursor-bottom', centers.at(-1) + 'px');
      node.style.setProperty('--cursor-middle', centers[Math.max(0, centers.length - 2)] + 'px');
      node.style.setProperty('--cursor-top', centers[0] + 'px');
    }
    const observer = new ResizeObserver(alignCursor);
    observer.observe(node);
    alignCursor();
    return () => observer.disconnect();
  }, [entries]);
  return (
    <div className="s top-tournaments">
      <p className="eyebrow">Your top tournament averages</p>
      <h2 className="headline">High scores</h2>
      <div className="tournament-scoreboard" ref={board}>
        <div className="scoreboard-labels" aria-hidden="true"><span>Rank</span><span>Tournament</span><span>Avg.</span></div>
        <i className="scoreboard-cursor" aria-hidden="true"/>
        <ol className="tournament-high-scores">
          {entries.map(entry => (
            <li key={entry.tournament.id ?? entry.tournament.name} data-best={entry.rank === 1}>
              <span className="tournament-place">{entry.rank === 1 ? '1st' : entry.rank === 2 ? '2nd' : '3rd'}</span>
              <h3>{entry.tournament.name}</h3>
              <strong>{fmt1(entry.average)}</strong>
            </li>
          ))}
        </ol>
      </div>
      {tied && <p className="small">Tied averages share a rank.</p>}
    </div>
  );
}
