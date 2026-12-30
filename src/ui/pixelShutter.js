export function playPixelShutter(section, snapshot) {
  const bounds = section.getBoundingClientRect();
  const layer = document.createElement('div');
  layer.className = 'pixel-shutter-layer';
  layer.setAttribute('aria-hidden', 'true');
  layer.inert = true;
  const outgoing = document.createElement('div');
  outgoing.className = 'pixel-shutter-outgoing arcade-progress';
  outgoing.style.background = snapshot.background;
  snapshot.node.style.position = 'relative';
  snapshot.node.style.height = bounds.height + 'px';
  [...snapshot.node.children].forEach((node, i) => {
    const rect = snapshot.layout[i];
    Object.assign(node.style, {
      position: 'absolute', left: rect.left + 'px', top: rect.top + 'px',
      width: rect.width + 'px', height: rect.height + 'px', margin: '0',
    });
  });
  outgoing.append(snapshot.node);
  const line = snapshot.node.querySelector('.step-line');
  if (line) {
    line.style.transformBox = 'fill-box';
    line.style.transformOrigin = 'bottom';
  }
  const canvas = document.createElement('canvas');
  canvas.width = 120;
  canvas.height = Math.ceil(bounds.height / bounds.width * canvas.width);
  layer.append(outgoing, canvas);
  section.append(layer);
  const context = canvas.getContext('2d');
  const colors = ['#01CBCF', '#FE546F', '#FFD080'];
  const shadows = ['#0188A5', '#DF0772', '#FF9E7D'];
  const clamp = value => Math.max(0, Math.min(1, value));
  const ease = value => value * value * (3 - 2 * value);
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
    if (line) line.style.transform = 'scaleY(' + (1 - .94 * clamp(elapsed / 150)) + ')';
    context.clearRect(0, 0, canvas.width, canvas.height);
    colors.forEach((color, i) => {
      const time = clamp((elapsed - i * 30) / 600);
      const x = time < .5
        ? -126 + 126 * ease(clamp(time / .43))
        : 126 * ease(clamp((time - .57) / .43));
      const left = Math.round(x / 2) * 2;
      const top = Math.floor(i * canvas.height / 3);
      const bottom = Math.ceil((i + 1) * canvas.height / 3);
      context.fillStyle = color;
      context.fillRect(left, top, 126, bottom - top);
      context.fillStyle = shadows[i];
      context.fillRect(left, bottom - 2, 126, 2);
      // The moving edge has two small pixel steps.
      if (left < 0) {
        context.clearRect(left + 122, top, 4, 2);
        context.clearRect(left + 124, top + 2, 2, 2);
      } else if (left > 0) {
        context.clearRect(left, bottom - 2, 4, 2);
        context.clearRect(left, bottom - 4, 2, 2);
      }
    });
    if (elapsed >= 325) outgoing.remove();
    if (elapsed < 660) frame = requestAnimationFrame(paint);
    else cleanup();
  }
  frame = requestAnimationFrame(paint);
  return cleanup;
}
