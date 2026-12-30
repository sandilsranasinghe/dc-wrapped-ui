// A pixel liquid curtain with lit left edges and peach undersides.
export function playPixelMelt(section, snapshot) {
  const bounds = section.getBoundingClientRect();
  const layer = document.createElement('div');
  layer.className = 'pixel-melt-layer';
  layer.setAttribute('aria-hidden', 'true');
  layer.inert = true;

  const outgoing = document.createElement('div');
  outgoing.className = 'pixel-melt-outgoing arcade-rounds';
  outgoing.style.setProperty('--melt-backdrop', snapshot.background);
  snapshot.node.style.height = bounds.height + 'px';
  outgoing.append(snapshot.node);

  const canvas = document.createElement('canvas');
  // Three screen pixels per logical pixel at the usual mobile story width.
  const width = 120;
  const height = Math.ceil(bounds.height / bounds.width * width);
  canvas.width = width;
  canvas.height = height;
  layer.append(outgoing, canvas);
  section.append(layer);
  const context = canvas.getContext('2d');
  const columns = 24;
  const columnWidth = width / columns;
  const delays = Array.from({ length: columns }, (_, i) =>
    (Math.sin(i * 7.13 + 1.4) + 1) * .035 + (i % 3) * .009);
  const clamp = value => Math.max(0, Math.min(1, value));
  const edge = (t, i) => {
    const progress = clamp((t - delays[i]) / .34);
    return Math.ceil((height + 12) * progress * progress / 2) * 2;
  };
  const cells = [...snapshot.node.querySelectorAll('.pop')];
  const control = section.parentElement.querySelector('.progress');
  let elapsed = 0;
  let last = performance.now();
  let frame;
  const cleanup = () => {
    cancelAnimationFrame(frame);
    layer.remove();
  };

  function paint(now) {
    if (!control?.classList.contains('paused') && !document.hidden) elapsed += now - last;
    last = now;
    const t = Math.min(1, elapsed / 780);
    cells.forEach((cell, i) => {
      if (t > .03 + (i % 12) * .003) cell.style.background = '#FFD080';
    });
    context.clearRect(0, 0, width, height);
    const bottoms = delays.map((_, i) => edge(t, i));
    const tops = delays.map((_, i) => t < .5 ? 0 : edge(t - .5, i));
    const fill = (color, x, y, w, h) => {
      if (h <= 0) return;
      context.fillStyle = color;
      context.fillRect(x, y, w, h);
    };
    // Paint the continuous body first so neighbouring columns share one surface.
    for (let i = 0; i < columns; i++) {
      fill('#FFD080', i * columnWidth, tops[i], columnWidth, bottoms[i] - tops[i]);
    }
    for (let i = 0; i < columns; i++) {
      const x = i * columnWidth;
      const bottom = bottoms[i];
      const top = tops[i];
      if (bottom <= top) continue;

      // Only shade exposed edges. There are no seams between full columns.
      if (bottom < height) {
        fill('#FF9E7D', x, Math.max(top, bottom - 2), columnWidth, Math.min(2, bottom - top));
        const right = bottoms[i + 1] ?? bottom;
        const shadowTop = Math.max(top, right, bottom - 12);
        fill('#FF9E7D', x + columnWidth - 1, shadowTop, 1, bottom - shadowTop);
        const left = bottoms[i - 1] ?? bottom;
        if (i % 3 === 1 && bottom - Math.max(top, left) > 5) {
          const lightTop = Math.max(top + 1, bottom - 9);
          fill('#FFFDFF', x, lightTop, 1, Math.min(4, bottom - 3 - lightTop));
          fill('#FFFDFF', x + 1, bottom - 4, 1, 1);
        }
      }
      // As the curtain drains, the upper rim catches the same warm shading.
      if (top > 0 && top < height) {
        fill('#FF9E7D', x, top, columnWidth, Math.min(2, bottom - top));
        const left = tops[i - 1] ?? top;
        if (i % 4 === 2 && left > top + 5) {
          fill('#FFFDFF', x + 1, top + 3, 1, Math.min(4, bottom - top - 3));
        }
      }
    }
    if (t >= .5) outgoing.remove();
    if (t < 1) frame = requestAnimationFrame(paint);
    else cleanup();
  }
  frame = requestAnimationFrame(paint);
  return cleanup;
}
