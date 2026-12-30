// Spread a connected, irregular ink silhouette on a small pixel grid.
export function playPixelInk(section, snapshot) {
  const bounds = section.getBoundingClientRect();
  const layer = document.createElement('div');
  layer.className = 'pixel-ink-layer';
  layer.setAttribute('aria-hidden', 'true');
  layer.inert = true;
  const old = document.createElement('div');
  old.className = 'pixel-ink-outgoing arcade-win-rate';
  old.style.background = snapshot.background;
  snapshot.node.style.height = bounds.height + 'px';
  snapshot.node.style.transform = 'translateY(' + -snapshot.scrollTop + 'px)';
  snapshot.node.style.position = 'relative';
  [...snapshot.node.children].forEach((node, i) => {
    const rect = snapshot.layout[i];
    Object.assign(node.style, {
      position: 'absolute', left: rect.left + 'px', top: rect.top + 'px',
      width: rect.width + 'px', height: rect.height + 'px', margin: '0',
    });
  });
  old.append(snapshot.node);
  const canvas = document.createElement('canvas');
  const width = 100;
  const height = Math.ceil(width * bounds.height / bounds.width);
  canvas.width = width;
  canvas.height = height;
  layer.append(old, canvas);
  const patches = snapshot.seeds.map(seed => {
    const node = document.createElement('i');
    node.className = 'pixel-ink-patch';
    Object.assign(node.style, {
      left: seed.x + 'px', top: seed.y + 'px',
      width: seed.width + 'px', height: seed.height + 'px',
    });
    layer.append(node);
    return node;
  });
  section.append(layer);
  const context = canvas.getContext('2d');
  const originX = snapshot.x * width;
  const originY = snapshot.y * height;
  const cells = [];
  let maximum = 0;
  for (let y = 0; y < height; y += 2) {
    for (let x = 0; x < width; x += 2) {
      const dx = x - originX;
      const dy = y - originY;
      const angle = Math.atan2(dy, dx);
      const lobes = 1 + .12 * Math.sin(angle * 5) + .07 * Math.cos(angle * 9);
      const distance = Math.hypot(dx, dy) / lobes +
        1.5 * Math.sin(x * .18 + y * .21);
      cells.push({ x, y, distance: Math.max(0, distance) });
      maximum = Math.max(maximum, distance);
    }
  }
  const progress = section.parentElement.querySelector('.progress');
  let elapsed = 0;
  let previous = performance.now();
  let frame;
  const cleanup = () => {
    cancelAnimationFrame(frame);
    layer.remove();
  };
  function paint(now) {
    if (!progress?.classList.contains('paused') && !document.hidden) elapsed += now - previous;
    previous = now;
    const time = Math.min(1, elapsed / 780);
    const opening = time >= .5;
    const phase = opening ? (time - .5) / .5 : Math.min(1, time / .46);
    const radius = maximum * (1 - Math.pow(1 - phase, 2));
    context.clearRect(0, 0, width, height);
    patches.forEach(node => {
      node.style.display = opening ? 'none' : 'block';
      const scale = 1 + phase * phase * 110;
      node.style.transform = 'scale(' + scale + ')';
    });
    for (const cell of cells) {
      const covered = opening && cell.distance > radius;
      if (!covered) continue;
      // A narrow coral rim makes the irregular silhouette legible on purple.
      const rim = Math.abs(cell.distance - radius) < 2;
      context.fillStyle = rim ? '#FE546F' : '#B60862';
      context.fillRect(cell.x, cell.y, 2, 2);
    }
    if (opening) old.remove();
    if (time < 1) frame = requestAnimationFrame(paint);
    else cleanup();
  }
  frame = requestAnimationFrame(paint);
  return cleanup;
}
