import { useLayoutEffect, useRef } from 'react';

export function AmbientPattern({ pattern }) {
  const root = useRef(null);
  const count = pattern === 'dots' ? 14 : pattern === 'crosses' ? 8 : 0;
  useLayoutEffect(() => {
    const layer = root.current;
    function align() {
      const width = layer.clientWidth;
      const height = layer.clientHeight;
      const spacing = pattern === 'dots' ? 10 : 40;
      const offset = pattern === 'dots' ? 4 : 2;
      [...layer.children].forEach((node, i) => {
        let x;
        let y;
        if (pattern === 'dots') {
          x = width * (.08 + ((i * 37) % 83) / 100);
          y = i % 2 === 0 ? 82 + i * 5 : height - 155 + i * 3;
        } else {
          x = i % 2 === 0 ? 12 : width - 32;
          y = 90 + (height - 190) * i / Math.max(1, count - 1);
        }
        node.style.left = (Math.round((x - offset) / spacing) * spacing + offset) + 'px';
        node.style.top = (Math.round((y - offset) / spacing) * spacing + offset) + 'px';
      });
    }
    const observer = new ResizeObserver(align);
    observer.observe(layer);
    align();
    return () => observer.disconnect();
  }, [pattern, count]);
  return (
    <div ref={root} className={'ambient-pattern ambient-' + pattern} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => <span key={i} style={{ '--phase': (-i * .83) + 's' }}/>)}
    </div>
  );
}
