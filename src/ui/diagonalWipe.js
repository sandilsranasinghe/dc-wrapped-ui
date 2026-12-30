export function playDiagonalWipe(section, snapshot) {
  const bounds = section.getBoundingClientRect();
  const layer = document.createElement('div');
  layer.className = 'diagonal-wipe-layer';
  layer.setAttribute('aria-hidden', 'true');
  layer.inert = true;
  const outgoing = document.createElement('div');
  outgoing.className = 'diagonal-wipe-outgoing arcade-partners';
  outgoing.style.background = snapshot.background;
  snapshot.node.style.height = bounds.height + 'px';
  snapshot.node.style.position = 'relative';
  [...snapshot.node.children].forEach((node, i) => {
    const rect = snapshot.layout[i];
    Object.assign(node.style, {
      position: 'absolute', left: rect.left + 'px', top: rect.top + 'px',
      width: rect.width + 'px', height: rect.height + 'px', margin: '0',
    });
  });
  outgoing.append(snapshot.node);
  const canvas = document.createElement('canvas');
  canvas.width = 120;
  canvas.height = Math.ceil(bounds.height / bounds.width * canvas.width);
  layer.append(outgoing, canvas);
  section.append(layer);
  const context = canvas.getContext('2d');
  const extent = canvas.width + canvas.height * .55 + 12;
  const clamp = value => Math.max(0, Math.min(1, value));
  let elapsed = 0;
  let last = performance.now();
  let frame;
  const progress = section.parentElement.querySelector('.progress');
  const cleanup = () => {
    cancelAnimationFrame(frame);
    layer.remove();
  };
  function paint(now) {
    if (!progress?.classList.contains('paused') && !document.hidden) elapsed += now - last;
    last = now;
    const time = clamp(elapsed / 700);
    const front = clamp(time / .44) * extent;
    const back = clamp((time - .48) / .5) * extent;
    context.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < canvas.height; y += 3) {
      const end = Math.ceil((front - y * .55) / 3) * 3;
      const start = time < .48 ? 0 : Math.ceil((back - y * .55) / 3) * 3;
      const left = Math.max(0, start);
      const right = Math.min(canvas.width, end);
      if (right <= left) continue;
      context.fillStyle = '#FE546F';
      context.fillRect(left, y, right - left, 3);
      context.fillStyle = '#FF9E7D';
      if (end <= canvas.width) context.fillRect(Math.max(left, end - 3), y, Math.min(3, right - left), 3);
      if (start > 0) context.fillRect(left, y, Math.min(2, right - left), 3);
    }
    if (time >= .48) outgoing.remove();
    if (time < 1) frame = requestAnimationFrame(paint);
    else cleanup();
  }
  frame = requestAnimationFrame(paint);
  return cleanup;
}
