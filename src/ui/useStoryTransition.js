import { playWindGust } from './windGust';
import { playPixelShutter } from './pixelShutter';
import { playDiagonalWipe } from './diagonalWipe';
import { playPixelInk } from './pixelInk';
import { useCallback, useLayoutEffect, useRef, useState } from 'react';

import { playPixelMelt } from './pixelMelt';

import { handoffs, movePiece } from './slideHandoffs';

function effectFor(from, to) {
  const pair = [from, to];
  if (pair.includes('closing') || pair.includes('welcome') || pair.includes('judge-welcome')) return 'travel';
  if (pair.includes('debater-card') || pair.includes('judge-card')) return 'tiles';
  if (pair.includes('edge') || pair.includes('judge-decides')) return 'iris';
  if (pair.includes('furthest') && pair.includes('rank')) return 'travel';
  if (pair.includes('scoresheet') || pair.includes('judge-categories') || pair.includes('league')) return 'dither';
  return 'shutter';
}

export function useStoryTransition(slides, startAt, setIndex, story, manuallyPaused) {
  const current = useRef(startAt);
  const [transition, setTransition] = useState({});
  useLayoutEffect(() => {
    if (!transition.gust) return;
    return playWindGust(story.current, transition.gust);
  }, [story, transition]);
  useLayoutEffect(() => {
    if (!transition.shutter) return;
    return playPixelShutter(story.current, transition.shutter);
  }, [story, transition]);
  useLayoutEffect(() => {
    if (!transition.diagonal) return;
    return playDiagonalWipe(story.current, transition.diagonal);
  }, [story, transition]);
  useLayoutEffect(() => {
    if (!transition.ink) return;
    return playPixelInk(story.current, transition.ink);
  }, [story, transition]);
  useLayoutEffect(() => {
    if (!transition.melt) return;
    return playPixelMelt(story.current, transition.melt);
  }, [story, transition]);
  useLayoutEffect(() => {
    if (!transition.pieces?.length) return;
    const section = story.current;
    const area = section.getBoundingClientRect();
    const targets = [...section.querySelectorAll(transition.destination)];
    if (!targets.length) return;
    const layer = document.createElement('div');
    layer.className = 'line-transfer';
    // Keep the portrait's scoped styles while it shrinks towards the school.
    if (transition.pair === 'debater-card/closing') layer.classList.add('arcade-debater-card');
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
    if (fading.length) {
      const echo = document.createElement('div');
      echo.className = 's scoresheet-echo';
      echo.append(...fading);
      layer.appendChild(echo);
    }
    const split = transition.pair === 'seat/growth';
    const pins = transition.pair === 'growth/league';
    const pieces = split || (pins && targets.length > transition.pieces.length)
      ? targets.map((_, i) => {
        const source = transition.pieces[i % transition.pieces.length];
        return { ...source, node: source.node.cloneNode(true) };
      })
      : transition.pieces;
    const destinations = targets.map(target => target.getBoundingClientRect());
    const animations = pieces.map(({ node, rect }, i) => {
      const target = destinations[i % targets.length];
      if (split) node.style.background = getComputedStyle(targets[i]).backgroundColor;
      Object.assign(node.style, {
        position: 'absolute', left: rect.left - area.left + 'px', top: rect.top - area.top + 'px',
        width: rect.width + 'px', height: rect.height + 'px', margin: '0',
        transformOrigin: 'top left', animation: 'none', opacity: 1,
      });
      layer.appendChild(node);
      return movePiece(transition.pair, node, rect, target, i, targets.length);
    });
    if (pieces[0].node.matches('.evolved-skill')) {
      animations.push(targets[0].animate([{ opacity: 0 }, { opacity: 1 }], {
        delay: 350, duration: 110, fill: 'backwards',
      }));
      animations.push(targets[0].closest('h3').animate([
        { filter: 'brightness(1)' }, { filter: 'brightness(1.6)' }, { filter: 'brightness(1)' },
      ], { delay: 430, duration: 320 }));
    }
    fading.forEach(node => animations.push(node.animate([
      { opacity: 1 }, { opacity: node.dataset.best === 'true' ? 1 : .16, offset: .35 }, { opacity: 0 },
    ], { duration: 420, fill: 'both' })));
    const control = section.parentElement.querySelector('.progress');
    const observer = new MutationObserver(() => {
      for (const a of animations) {
        if (a.playState !== 'finished') control.classList.contains('paused') ? a.pause() : a.play();
      }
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
      if (target.matches('line')) {
        // An SVG guide has a stroke, no box height or CSS background of its own.
        dest.height = '3px';
        dest.background = 'var(--red)';
      }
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
      if (from.marker != null) {
        start.background = 'var(--white)';
        flat.background = 'var(--gold)';
        const dot = document.createElement('div');
        layer.appendChild(dot);
        const first = section.querySelector('.score-marker').getBoundingClientRect();
        const at = (x, y) => ({ left: x - bounds.left - 5 + 'px', top: y - bounds.top - 5 + 'px',
          width: '10px', height: '10px', background: 'var(--gold)' });
        const arrive = at(first.left + first.width / 2, first.top + first.height / 2);
        animations.push(dot.animate([
          at(from.marker, from.top - 6), at(end.left + 14, end.top), arrive, { ...arrive, opacity: 0 },
        ], { duration: 485, easing: 'ease-in-out', fill: 'both' }));
      }
      const animation = line.animate([start, { ...flat, offset: .35 }, dest, { ...dest, opacity: 0 }], {
        duration: transition.lines.length > 1 ? 560 : 420, easing: 'ease-in-out', fill: 'both',
      });
      animations.push(animation);
    });
    Promise.all(animations.map(animation => animation.finished)).then(() => layer.remove()).catch(() => {});
    const observer = new MutationObserver(() => {
      const paused = section.parentElement.querySelector('.progress.paused');
      for (const animation of animations) {
        if (animation.playState !== 'finished') paused ? animation.pause() : animation.play();
      }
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
    const staticView = manuallyPaused ||
      document.documentElement.classList.contains('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ballot = !staticView && slides[previous].type === 'win-rate' && slides[target].type === 'theme'
      ? section.querySelector('.ballot') : null;
    const stamp = ballot?.querySelector('.impression').getBoundingClientRect();
    const area = section.getBoundingClientRect();
    const ink = ballot ? {
      node: section.querySelector('.s').cloneNode(true),
      background: getComputedStyle(section.parentElement).backgroundColor,
      scrollTop: section.scrollTop,
      layout: [...section.querySelector('.s').children].map(node => {
        const rect = node.getBoundingClientRect();
        return { left: rect.left - area.left, top: rect.top - area.top + section.scrollTop, width: rect.width, height: rect.height };
      }),
      seeds: [...section.querySelectorAll('.ballot-seep i')].map(node => {
        const rect = node.getBoundingClientRect();
        return { x: rect.left - area.left, y: rect.top - area.top, width: rect.width, height: rect.height };
      }),
      x: stamp ? (stamp.left + stamp.width / 2 - area.left) / area.width : .5,
      y: stamp ? (stamp.top + stamp.height / 2 - area.top) / area.height : .5,
    } : null;
    const pair = slides[previous].type + '/' + slides[target].type;
    const diagonal = !staticView && pair === 'partners/opponents' ? {
      node: section.querySelector('.s').cloneNode(true),
      background: getComputedStyle(section.parentElement).backgroundColor,
      layout: [...section.querySelector('.s').children].map(node => {
        const rect = node.getBoundingClientRect();
        return { left: rect.left - area.left, top: rect.top - area.top, width: rect.width, height: rect.height };
      }),
    } : null;
    if (diagonal) {
      diagonal.node.style.setProperty('--ink', getComputedStyle(section.querySelector('.people-tab')).getPropertyValue('--ink'));
    }
    const shutter = !staticView && pair === 'progress/scoresheet' ? {
      node: section.querySelector('.s').cloneNode(true),
      background: getComputedStyle(section.parentElement).backgroundColor,
      layout: [...section.querySelector('.s').children].map(node => {
        const rect = node.getBoundingClientRect();
        return { left: rect.left - area.left, top: rect.top - area.top, width: rect.width, height: rect.height };
      }),
    } : null;
    const gust = !staticView && pair === 'theme/furthest' ? {
      node: section.querySelector('.s').cloneNode(true),
      background: getComputedStyle(section.parentElement).backgroundColor,
      layout: [...section.querySelector('.s').children].map(node => {
        const rect = node.getBoundingClientRect();
        return { left: rect.left - area.left, top: rect.top - area.top, width: rect.width, height: rect.height };
      }),
    } : null;
    if (gust) {
      const originals = section.querySelectorAll('.s canvas');
      gust.node.querySelectorAll('canvas').forEach((node, i) => node.getContext('2d').drawImage(originals[i], 0, 0));
    }
    const routes = {
      'furthest/rank': ['.stairs .block', '.arcade-rank [role="img"]'],
      'rank/progress': ['.arcade-rank [role="img"]', '.arcade-progress svg line:last-of-type'],
      'progress/scoresheet': ['.step-line', '.cat-row .grow'],
    };
    const route = !staticView && !shutter && routes[pair];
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
      const marker = node.matches('.rank-track')
        ? rect.left + rect.width * parseFloat(node.style.getPropertyValue('--position')) / 100 : null;
      return { left: rect.left, top: rect.top, bottom: rect.bottom, width: rect.width, height: rect.height, color, path, marker };
    });
    const melt = !staticView && pair === 'rounds/minutes' ? {
      node: section.querySelector('.s').cloneNode(true),
      background: getComputedStyle(section.parentElement).backgroundColor,
    } : null;
    const transfer = !staticView && !melt && !gust && handoffs[pair];
    let destination = transfer?.[1];
    const pieces = transfer && [...section.querySelectorAll(transfer[0])]
      .filter((_, i) => pair !== 'rounds/minutes' || i < 56)
      .filter(el => !el.matches('.evolved-skill') || getComputedStyle(el).opacity !== '0')
      .map(el => {
        const node = el.cloneNode(true);
        const rect = el.getBoundingClientRect();
        if (el.matches('.skill-icon')) {
          node.style.backgroundColor = getComputedStyle(el).backgroundColor;
        } else if (el.matches('.evolved-skill')) {
          destination = '.match-row .skill-' + el.dataset.skill;
        } else if (el.matches('.arrow-tip, .speaker-podium, .mark-gap, .pop')) {
          const piece = document.createElement('span');
          piece.style.background = getComputedStyle(el).backgroundColor;
          return { node: piece, rect };
        }
        if (el.matches('.card, .theme-banner')) {
          const canvases = node.querySelectorAll('canvas');
          el.querySelectorAll('canvas').forEach((canvas, i) => canvases[i].getContext('2d').drawImage(canvas, 0, 0));
        }
        return { node, rect };
      });
    setTransition({
      gust, shutter, diagonal, ink, melt, pieces, destination, pair, from: slides[previous].type,
      dimmed: transfer && pair === 'scoresheet/edge' ? [...section.querySelectorAll('.cat-row')].map(row => ({
        node: row.cloneNode(true), rect: row.getBoundingClientRect(),
      })) : [],
      lines: lines?.length ? lines : null,
      target: route?.[1],
      static: Boolean(staticView),
      paper: null,
      effect: gust ? 'gust' : shutter ? 'skill-shutter' : diagonal ? 'diagonal' : ink ? 'ink' : melt ? 'melt' : target < previous ? 'reverse' : pieces?.length ? 'handoff' : lines?.length ? 'track' : ballot ? 'fold' : slides[target].type === 'rounds' ? 'shutter' : effectFor(slides[previous].type, slides[target].type),
      direction: target > previous ? 'forward' : 'backward',
    });
    setIndex(target);
  }, [setIndex, slides, story, manuallyPaused]);
  return { move, transition };
}