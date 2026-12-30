export function playWindGust(section, snapshot) {
  const bounds = section.getBoundingClientRect();
  const layer = document.createElement('div');
  layer.className = 'wind-gust-layer';
  layer.setAttribute('aria-hidden', 'true');
  layer.inert = true;
  const outgoing = document.createElement('div');
  outgoing.className = 'wind-gust-outgoing arcade-theme';
  outgoing.style.background = snapshot.background;
  snapshot.node.style.position = 'relative';
  snapshot.node.style.height = bounds.height + 'px';
  [...snapshot.node.children].forEach((node, i) => {
    const rect = snapshot.layout[i];
    node.style.setProperty('animation', 'none', 'important');
    node.style.setProperty('opacity', '1', 'important');
    Object.assign(node.style, {
      position: 'absolute', left: rect.left + 'px', top: rect.top + 'px',
      width: rect.width + 'px', height: rect.height + 'px', margin: '0',
    });
  });
  outgoing.append(snapshot.node);
  const canvas = document.createElement('canvas');
  canvas.width = 140;
  canvas.height = Math.ceil(bounds.height / bounds.width * canvas.width);
  layer.append(outgoing, canvas);
  section.append(layer);
  const context = canvas.getContext('2d');
  const progress = section.parentElement.querySelector('.progress');
  let elapsed = 0;
  let previous = performance.now();
  let frame;
  const cleanup = () => { cancelAnimationFrame(frame); layer.remove(); };
  function paint(now) {
    if (!progress?.classList.contains('paused') && !document.hidden) elapsed += now - previous;
    previous = now;
    const time = Math.min(1, elapsed / 650);
    const edge = -40 + 230 * time;
    const points = [];
    for (let i = 0; i <= 10; i++) {
      const x = Math.max(0, Math.min(140, Math.round((edge + Math.sin(i * 1.8) * 3) / 2) * 2));
      const y = Math.round(i * canvas.height / 10);
      points.push(x / 140 * 100 + '% ' + y / canvas.height * 100 + '%');
      if (i < 10) points.push(x / 140 * 100 + '% ' + Math.round((i + 1) * canvas.height / 10) / canvas.height * 100 + '%');
    }
    outgoing.style.clipPath = 'polygon(' + points.join(',') + ',100% 100%,100% 0)';
    context.clearRect(0, 0, canvas.width, canvas.height);
    // Each streak has its own launch time and speed, spread across the scene.
    for (let i = 0; i < 7; i++) {
      const delay = (i * 3 % 7) * .035;
      const duration = .64 + (i % 3) * .08;
      const local = Math.max(0, Math.min(1, (time - delay) / duration));
      if (local <= 0 || local >= 1) continue;
      const x = Math.round(-35 + (canvas.width + 70) * local);
      const y = Math.round((.12 + i * .125) * canvas.height + Math.sin(local * Math.PI) * (i % 2 ? 2 : -2));
      const length = Math.round((10 + i % 3 * 4) * Math.sin(local * Math.PI));
      context.fillStyle = '#C6B4D8';
      context.globalAlpha = Math.sin(local * Math.PI) * .36;
      context.fillRect(x, y, length, 1);
      context.fillRect(x + Math.round(length * .55), y - 1, Math.max(2, Math.round(length * .35)), 1);
    }
    if (time < 1) frame = requestAnimationFrame(paint);
    else cleanup();
  }
  frame = requestAnimationFrame(paint);
  return cleanup;
}
