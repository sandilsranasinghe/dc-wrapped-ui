import { useLayoutEffect, useRef } from 'react';

export function ClassroomScene() {
  const root = useRef(null);
  useLayoutEffect(() => {
    const scene = root.current;
    const image = scene.querySelector('img');
    const canvas = scene.querySelector('canvas');
    const progress = scene.closest('.stage').querySelector('.progress');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    function update() {
      const freeze = reduced.matches || document.documentElement.classList.contains('still') ||
        progress?.classList.contains('paused');
      if (freeze && image.complete && image.naturalWidth) {
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        canvas.getContext('2d').drawImage(image, 0, 0);
      }
      scene.dataset.frozen = String(freeze);
    }
    const observer = new MutationObserver(update);
    if (progress) observer.observe(progress, { attributes: true, attributeFilter: ['class'] });
    image.addEventListener('load', update);
    reduced.addEventListener('change', update);
    update();
    return () => {
      observer.disconnect();
      image.removeEventListener('load', update);
      reduced.removeEventListener('change', update);
    };
  }, []);
  return (
    <div className="classroom-scene" ref={root}>
      <img src="/art/classroom-v2.gif" width="2720" height="1280"
        alt="Pixel-art school debate in a classroom, with students, a judge and a debate motion on the board."/>
      <canvas aria-hidden="true"/>
    </div>
  );
}
