import { useCallback, useLayoutEffect, useRef, useState } from 'react';

function effectFor(from, to) {
  const pair = [from, to];
  if (pair.includes('closing') || pair.includes('welcome') || pair.includes('judge-welcome')) return 'travel';
  if (pair.includes('debater-card') || pair.includes('judge-card')) return 'tiles';
  if (pair.includes('edge') || pair.includes('judge-decides')) return 'iris';
  if (pair.includes('furthest') && pair.includes('rank')) return 'travel';
  if (pair.includes('scoresheet') || pair.includes('judge-categories') || pair.includes('league')) return 'dither';
  return 'shutter';
}

export function useStoryTransition(slides, startAt, setIndex, story) {
  const current = useRef(startAt);
  const [transition, setTransition] = useState({});
  useLayoutEffect(() => {
    if (!transition.pieces?.length) return;
    const section = story.current;
    const area = section.getBoundingClientRect();
    const targets = [...section.querySelectorAll(transition.destination)];
    if (!targets.length) return;
    const layer = document.createElement('div');
    layer.className = 'line-transfer';
    layer.setAttribute('aria-hidden', 'true');
    section.appendChild(layer);
    const fading = transition.dimmed.map(({ node, rect }) => {
      Object.assign(node.style, {
        position: 'absolute', left: rect.left - area.left + 'px', top: rect.top - area.top + 'px',
        width: rect.width + 'px', margin: '0', background: 'var(--black)',
      });
      node.querySelectorAll('.skill-icon').forEach(icon => { icon.style.visibility = 'hidden'; });
      return node;
    });
    fading.forEach(node => layer.appendChild(node));
    const animations = transition.pieces.map(({ node, rect }, i) => {
      const target = targets[i % targets.length].getBoundingClientRect();
      const x = target.left - rect.left;
      const y = target.top - rect.top;
      const sx = target.width / Math.max(1, rect.width);
      const sy = target.height / Math.max(1, rect.height);
      Object.assign(node.style, {
        position: 'absolute', left: rect.left - area.left + 'px', top: rect.top - area.top + 'px',
        width: rect.width + 'px', height: rect.height + 'px', margin: '0',
        transformOrigin: 'top left', animation: 'none', opacity: 1,
      });
      layer.appendChild(node);
      const baseline = transition.destination === '.trail svg';
      const end = 'translate('+x+'px,'+(y + (baseline ? target.height : 0))+'px) scale('+sx+','+(baseline ? 3 / rect.height : sy)+')';
      const frames = [
        { transform: 'none' },
        { transform: end, offset: .85 },
        { transform: end, opacity: 0 },
      ];
      if (transition.destination === '.seat-stage') {
        frames.splice(1, 0, { transform: 'translateY('+y+'px) scaleY(.13)', offset: .42 });
      }
      if (transition.destination === '.pixel-scene') {
        frames[1].transform = frames[2].transform = end + ' scale(.05)';
      }
      return node.animate(frames, { duration: 520, easing: 'cubic-bezier(.3,0,.2,1)', fill: 'both' });
    });
    fading.forEach(node => animations.push(node.animate([
      { opacity: 1 }, { opacity: node.dataset.best === 'true' ? 1 : .16, offset: .35 }, { opacity: 0 },
    ], { duration: 420, fill: 'both' })));
    const control = section.parentElement.querySelector('.progress');
    const observer = new MutationObserver(() => {
      animations.forEach(a => control.classList.contains('paused') ? a.pause() : a.play());
    });
    observer.observe(control, { attributes: true, attributeFilter: ['class'] });
    Promise.all(animations.map(a => a.finished)).then(() => layer.remove()).catch(() => {});
    return () => {
      observer.disconnect();
      animations.forEach(a => a.cancel());
      layer.remove();
    };
  }, [story, transition]);
  useLayoutEffect(() => {
    if (!transition.lines) return;
    const section = story.current;
    const bounds = section.getBoundingClientRect();
    const targets = [...section.querySelectorAll(transition.target)];
    if (!targets.length) return;
    const layer = document.createElement('div');
    layer.className = 'line-transfer';
    layer.setAttribute('aria-hidden', 'true');
    section.appendChild(layer);
    const animations = [];
    const source = transition.lines[0];
    if (source.path) {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('width', '100%');
      svg.setAttribute('height', '100%');
      layer.appendChild(svg);
      const path = document.createElementNS(svg.namespaceURI, 'path');
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke', 'var(--red)');
      path.setAttribute('stroke-width', '4');
      svg.appendChild(path);
      const shape = (points) => 'path("' + points.map(([x,y], i) =>
        (i ? 'L' : 'M') + x + ' ' + y).join(' ') + '")';
      const points = source.path.map(([x,y]) => [x - bounds.left, y - bounds.top]);
      const baseline = source.bottom - bounds.top;
      const flat = points.map(([x]) => [x, baseline]);
      animations.push(path.animate([
        { d: shape(points) }, { d: shape(flat), offset: .85 }, { d: shape(flat), opacity: 0 },
      ], { duration: 175, fill: 'both', easing: 'ease-in-out' }));
    }
    const destinations = transition.lines.length > 1 ? transition.lines.map(() => targets[0]) : targets;
    destinations.forEach((target, i) => {
      const end = target.getBoundingClientRect();
      const from = transition.lines[i] || transition.lines[0];
      const line = document.createElement('div');
      layer.appendChild(line);
      const dest = {
        left: end.left - bounds.left + 'px', top: end.top - bounds.top + 'px',
        width: end.width + 'px', height: Math.min(12, end.height) + 'px',
        background: getComputedStyle(target).backgroundColor,
      };
      if (transition.lines.length > 1) {
        dest.width = end.width / transition.lines.length + 'px';
        dest.left = end.left - bounds.left + i * end.width / transition.lines.length + 'px';
        dest.background = 'var(--edge)';
      }
      const start = {
        left: from.left - bounds.left + 'px', top: from.top - bounds.top + 'px',
        width: from.width + 'px', height: from.height + 'px', background: from.color,
      };
      if (from.path) {
        start.top = (from.bottom - bounds.top) + 'px';
        start.height = '4px';
        const split = line.animate([start, dest, { ...dest, opacity: 0 }], {
          delay: 150, duration: 270, fill: 'forwards', easing: 'ease-out',
        });
        animations.push(split);
        return;
      }
      const flat = { ...start, top: (from.bottom - bounds.top - 5) + 'px', height: '5px' };
      const animation = line.animate([start, { ...flat, offset: .35 }, dest, { ...dest, opacity: 0 }], {
        duration: 420, easing: 'ease-in-out', fill: 'both',
      });
      animations.push(animation);
    });
    Promise.all(animations.map(animation => animation.finished)).then(() => layer.remove()).catch(() => {});
    const observer = new MutationObserver(() => {
      const paused = section.parentElement.querySelector('.progress.paused');
      animations.forEach(animation => paused ? animation.pause() : animation.play());
    });
    observer.observe(section.parentElement.querySelector('.progress'), { attributes: true, attributeFilter: ['class'] });
    return () => {
      observer.disconnect();
      animations.forEach(animation => animation.cancel());
      layer.remove();
    };
  }, [story, transition]);
  useLayoutEffect(() => {
    if (!transition.paper) return;
    const { node, rect } = transition.paper;
    const section = story.current;
    const bounds = section.getBoundingClientRect();
    const flag = section.querySelector('.flag-cloth').getBoundingClientRect();
    node.classList.add('folding-paper');
    node.setAttribute('aria-hidden', 'true');
    Object.assign(node.style, {
      left: rect.left - bounds.left + 'px', top: rect.top - bounds.top + 'px',
      width: rect.width + 'px', height: rect.height + 'px',
      '--flag-x': flag.left - rect.left + 'px', '--flag-y': flag.top - rect.top + 'px',
      '--flag-width': flag.width + 'px', '--flag-height': flag.height + 'px',
    });
    section.appendChild(node);
    const finish = () => node.remove();
    node.addEventListener('animationend', event => {
      if (event.target === node) finish();
    });
    return finish;
  }, [story, transition]);

  const move = useCallback((update) => {
    const previous = current.current;
    const target = typeof update === 'function' ? update(previous) : update;
    if (target === previous) return;
    current.current = target;
    const section = story.current;
    const staticView = section?.parentElement.querySelector('.progress.paused') ||
      document.documentElement.classList.contains('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ballot = !staticView && slides[previous].type === 'win-rate' && slides[target].type === 'theme'
      ? section.querySelector('.ballot') : null;
    const pair = slides[previous].type + '/' + slides[target].type;
    const routes = {
      'furthest/rank': ['.stairs .block', '.arcade-rank [role="img"]'],
      'rank/progress': ['.arcade-rank [role="img"]', '.arcade-progress svg line:last-of-type'],
      'progress/scoresheet': ['.step-line', '.cat-row .grow'],
    };
    const route = !staticView && routes[pair];
    const lines = route && [...section.querySelectorAll(route[0])].map(node => {
      const rect = node.getBoundingClientRect();
      const color = node.matches('.step-line') ? 'var(--red)' : getComputedStyle(node).backgroundColor;
      let path;
      if (node.matches('.step-line')) {
        const matrix = node.getScreenCTM();
        const length = node.getTotalLength();
        path = Array.from({ length: 101 }, (_, i) => {
          const point = node.getPointAtLength(length * i / 100).matrixTransform(matrix);
          return [point.x, point.y];
        });
      }
      return { left: rect.left, top: rect.top, bottom: rect.bottom, width: rect.width, height: rect.height, color, path };
    });
    const transfers = {
      'scoresheet/edge': ['.cat-row[data-best="true"] .skill-icon', '.ability .skill-icon'],
      'edge/wins': ['.ability .skill-icon', '.match-row .skill-icon'],
      'wins/seat': ['.match-row', '.seat-stage'],
      'seat/growth': ['.seat-stage', '.trail svg'],
      'growth/league': ['.trail rect', '.league-stamp .pin'],
      'league/debater-card': ['.league-stamp', '.card .stat-row'],
      'debater-card/closing': ['.card', '.pixel-scene'],
    };
    const transfer = !staticView && transfers[pair];
    let destination = transfer?.[1];
    const pieces = transfer && [...section.querySelectorAll(transfer[0])].map(el => {
      const node = el.cloneNode(true);
      const rect = el.getBoundingClientRect();
      if (el.matches('.skill-icon')) {
        node.style.backgroundColor = getComputedStyle(el).backgroundColor;
        if (pair === 'edge/wins') destination = '.match-row .' + el.classList[1];
      } else if (el.matches('rect, .seat-stage, .match-row')) {
        const piece = document.createElement('span');
        piece.style.background = el.matches('rect') ? getComputedStyle(el).fill : 'var(--gold)';
        return { node: piece, rect };
      }
      if (el.matches('.card')) {
        const canvases = node.querySelectorAll('canvas');
        el.querySelectorAll('canvas').forEach((canvas, i) => canvases[i].getContext('2d').drawImage(canvas, 0, 0));
      }
      return { node, rect };
    });
    setTransition({
      pieces, destination,
      dimmed: transfer && pair === 'scoresheet/edge' ? [...section.querySelectorAll('.cat-row')].map(row => ({
        node: row.cloneNode(true), rect: row.getBoundingClientRect(),
      })) : [],
      lines: lines?.length ? lines : null,
      target: route?.[1],
      static: Boolean(staticView),
      paper: ballot && { node: ballot.cloneNode(true), rect: ballot.getBoundingClientRect() },
      effect: pieces?.length ? 'handoff' : lines?.length ? 'track' : ballot ? 'fold' : slides[target].type === 'rounds' ? 'shutter' : effectFor(slides[previous].type, slides[target].type),
      direction: target > previous ? 'forward' : 'backward',
    });
    setIndex(target);
  }, [setIndex, slides, story]);
  return { move, transition };
}