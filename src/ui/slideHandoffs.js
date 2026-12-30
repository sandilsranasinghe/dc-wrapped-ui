// Handoffs use the old slide's geometry and the new slide's settled layout.
// Only the moving fragments are cloned. The navigation never leaves the page.
export const handoffs = {
  'welcome/rounds': ['.split > div:last-child', '.s [role="img"] .pop:first-child'],
  'rounds/minutes': ['.s [role="img"] .pop', '.minute-grid [role="img"]'],
  'minutes/win-rate': ['.minute-grid [role="img"]', '.paper-wrap'],
  'theme/furthest': ['.theme-banner', '.stairs .climber'],
  'scoresheet/edge': ['.cat-row[data-best="true"] .skill-icon', '.ability .skill-icon'],
  'edge/wins': ['.evolved-skill', '.match-row .skill-icon'],
  'wins/seat': ['.match-row.largest .mark-gap', '.speaker-podium'],
  'seat/growth': ['.speaker-podium', '.growth-row .arrow-shaft'],
  'growth/league': ['.growth-row .arrow-tip', '.league-stamp .pin'],
  'league/debater-card': ['.league-stamp', '.card'],
  'debater-card/closing': ['.card', '.pixel-scene'],
};

export function movePiece(pair, node, rect, target, i, targetCount) {
  const x = target.left - rect.left;
  const y = target.top - rect.top;
  const sx = target.width / Math.max(1, rect.width);
  const sy = target.height / Math.max(1, rect.height);
  const place = (dx, dy, w = 1, h = w) => `translate(${dx}px,${dy}px) scale(${w},${h})`;
  const end = place(x, y, sx, sy);
  const play = (frames, duration = 520, delay = 0, easing = 'ease-in-out') =>
    node.animate(frames, { duration, delay, easing, fill: 'both' });

  switch (pair) {
    case 'welcome/rounds': {
      node.className = 'flying-rounds';
      // Let the box collapse into the first cell. The counter always starts at zero.
      node.style.transformOrigin = 'center';
      const arrive = place(x + (target.width - rect.width) / 2,
        y + (target.height - rect.height) / 2, 16 / rect.width, 16 / rect.height);
      return play([
        { transform: 'none' },
        { transform: arrive, background: 'var(--white)', opacity: 1, offset: .78 },
        { transform: arrive, background: 'var(--white)', opacity: 0 },
      ], 400);
    }
    case 'rounds/minutes': {
      const size = (target.width - 39) / 14;
      const dx = x + (i % 14) * (size + 3);
      const dy = y - Math.floor(i / 14) * size * .35;
      return play([
        { transform: 'none' },
        { transform: place(dx, dy - 26, size / rect.width), opacity: 1, offset: .7 },
        { transform: place(dx, dy, size / rect.width), opacity: 0 },
      ], 410, i % 7 * 14);
    }
    case 'minutes/win-rate':
      node.classList.add('grid-paper');
      return play([
        { transform: 'none' },
        { transform: end, background: '#fff3d4', opacity: 1, offset: .84 },
        { transform: end, background: '#fff3d4', opacity: 0 },
      ], 440);
    case 'theme/furthest': {
      // Keep the student's feet on the flag base as it becomes the first step.
      // The flag pose has a wider canvas, but the same 26-pixel height.
      const scale = target.height / (rect.width * .4 * 26 / 24);
      const landing = place(x + target.width / 2 - rect.width * .2 * scale, y + target.height - rect.height * .88 * scale, scale);
      return play([{ transform: 'none' }, { transform: landing, opacity: 1, offset: .84 },
        { transform: landing, opacity: 0 }], 460);
    }
    case 'wins/seat': {
      const trim = place(x, y, sx, 7 / rect.height);
      return play([
        { transform: 'none', background: '#df0772' },
        { transform: trim, background: '#ffd080', opacity: 1, offset: .82 },
        { transform: trim, opacity: 0 },
      ], 420);
    }
    case 'seat/growth':
      return play([
        { transform: 'none', background: '#37243f', boxShadow: 'inset 0 7px #ffd080' },
        { transform: 'scaleY(.1)', background: '#ffd080', offset: .3 },
        { transform: end, background: getComputedStyle(node).backgroundColor, opacity: 1, offset: .84 },
        { transform: end, opacity: 0 },
      ], 630 + i * 120);
    case 'growth/league': {
      const delay = 500 + i % targetCount * 1200 / targetCount;
      return play([
        { transform: 'none' },
        { transform: 'scale(2)', offset: 90 / (delay + 170) },
        { transform: end, background: '#e7233a', offset: 440 / (delay + 170) },
        { transform: end, opacity: 1, background: '#e7233a', offset: delay / (delay + 170) },
        { transform: end, opacity: 0, background: '#e7233a' },
      ], delay + 170, 0, 'linear');
    }
    case 'league/debater-card': {
      const stack = place(x + (target.width - rect.width) / 2, y + (target.height - rect.height) / 2);
      node.classList.add('stacked-result');
      return play([
        { transform: 'none' },
        { transform: stack + ` rotate(${(i % 3 - 1) * 4}deg)`, opacity: 1, offset: .53 },
        { transform: end, background: '#352a55', opacity: 1, offset: .93 },
        { transform: end, opacity: 0 },
      ], 730);
    }
    case 'debater-card/closing': {
      // The school entrance sits below the clock in the 180 x 88 scene.
      node.style.transformOrigin = 'center';
      const door = place(x + target.width * 70 / 180 - rect.width / 2,
        y + target.height * 65 / 88 - rect.height / 2, .04) + ' rotate(-9deg)';
      return play([{ transform: 'none' }, { transform: door, opacity: 1, offset: .9 },
        { transform: door, opacity: 0 }], 600);
    }
    default:
      return play([{ transform: 'none' }, { transform: end, opacity: 1, offset: .85 },
        { transform: end, opacity: 0 }], 520, 0, 'cubic-bezier(.3,0,.2,1)');
  }
}
