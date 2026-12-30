import { useEffect, useRef } from 'react';

const ink = '#352a55';
const red = '#df0772';
const light = '#ff9e7d';
const shadow = '#3a3264';
const cream = '#fffdff';
const gold = '#ffd080';
const purple = '#3a3264';
const navy = '#352a55';

const student = [
  '        kkkkkk    ',
  '      kkpppppkkk  ',
  '     kppkkkkpppk  ',
  '    kppkkkkkkkkkk ',
  '    kkkkkssskkskk ',
  '    kkksasssssssk ',
  '    kkksaksssskak ',
  '    kkasaksssskak ',
  '    kkksssssssssk ',
  '     kkkassskssk  ',
  '       kkassssk   ',
  '     kwwkkaaakk   ',
  '    kwwwwkrrkwwk  ',
  '   krkwwwwrrwwwkk ',
  '   krkwwwwrrwwkwk ',
  '   krkwbbwrwwkwbwk',
  '   krkwbbwrwwkbbk ',
  '   krkwwwwrwwkkak ',
  '   kkkwwwwwwwksak ',
  '    kkkkkkkkkkkkk ',
  '     kbbbbkbbbk   ',
  '     kbbbk kbbk   ',
  '     kbbbk kbbbk  ',
  '     kkkkk kkkkk  ',
  '    kpppk  kppppk ',
  '    kkkkk  kkkkkk ',
];
const colors = { k: ink, w: cream, s: '#ed9d65', a: '#ae583d', r: red, p: purple, b: '#a9a0ba' };

function sprite(ctx, x, y, scale = 1) {
  student.forEach((row, j) => [...row].forEach((c, i) => {
    if (!colors[c]) return;
    ctx.fillStyle = colors[c];
    ctx.fillRect(x + i * scale, y + j * scale, scale, scale);
  }));
}

function school(ctx, dusk, layer) {
  function box(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  function line(x,y,u,v,color) {
    const length = Math.max(Math.abs(u-x), Math.abs(v-y));
    for (let i=0; i<=length; i++) box(Math.round(x+(u-x)*i/length),Math.round(y+(v-y)*i/length),1,1,color);
  }
  if (layer === "sky") {
  box(0,0,180,88,ink);
  for (let i=0; i<45; i++) box((i*71)%180, (i*29)%42, 1, 1, i%4 ? purple : cream);
  return;
  }
  if (layer === "sun") {
  for (let y=0;y<50;y++) {
    const radius = Math.round(Math.sqrt(625 - (y-25)**2));
    if (y < 22 || y%4 < 3) box(123-radius, y+4, radius*2,1,dusk ? gold : red);
  }
  return;
  }
  if (layer === "birds") {
  for (const [x,y] of [[36,19],[43,16],[101,21],[109,17]]) {
    line(x,y,x+3,y+2,cream);
    line(x+3,y+2,x+6,y-1,cream);
  }
  return;
  }
  for (let i=0;i<180;i++) {
    const y = 46+Math.round(5*Math.sin(i/12)+3*Math.cos(i/8));
    box(i,y,1,64-y,shadow);
    box(i,y+4,1,18,purple);
  }
  for (let x=0;x<180;x+=6) box(x,44+(x*7)%13,5,25,navy);
  box(21,45,119,26,light);
  box(22,47,117,24,shadow);
  for (let i=0;i<8;i++) {
    box(21-i,45-i,119+2*i,1,i===0 ? ink : i===7 ? light : red);
    for (let x=22-i;x<140+i;x+=4) box(x,45-i,1,1,shadow);
  }
  for (let x=24;x<139;x+=10) {
    box(x,52,6,17,ink);
    box(x+1,50,4,2,ink);
    box(x+2,49,2,2,ink);
    box(x+1,55,4,9,dusk ? gold : cream);
    box(x+3,55,1,9,ink);
    box(x,59,6,1,ink);
    box(x+7,47,2,23,light);
    box(x+7,48,1,21,cream);
  }
  box(56,31,29,40,ink);
  box(58,32,25,38,red);
  box(60,33,21,37,light);
  for (let i=0;i<13;i++) box(57+i,31-i,27-i*2,1,i%2?red:shadow);
  box(69,12,1,9,cream);
  box(70,12,9,5,red);
  box(65,36,11,11,ink);
  box(66,37,9,9,cream);
  line(70,41,70,38,ink);

  box(57,50,27,2,ink);
  box(64,56,13,15,ink);
  box(66,54,9,3,ink);
  box(70,57,1,12,light);
  for (const [x,y,dir] of [[12,21,1],[154,30,-1],[172,16,-1]]) {
    for (let t=0;t<54;t++) box(x+Math.round(dir*t/8),y+t,3,1,ink);
    for (const [dx,dy] of [[-22,4],[-17,-9],[-5,-14],[16,-10],[20,5],[9,14],[-11,15]]) {
      for (let i=0;i<20;i++) {
        const px=x+Math.round(dx*i/20);
        const py=y+Math.round(dy*i/20-5*Math.sin(i/6));
        box(px,py,2,2,ink);
        if (i%2===0) box(px,py+2,1,Math.round(4*Math.sin(i/7))+1,ink);
      }
    }
  }
  box(0,69,180,19,ink);
  for (let i=0;i<180;i++) {
    const y=69+Math.floor(3*Math.sin(i/6));
    box(i,y,1,5,navy);
    if (i%3===0) box(i,y,2,1,red);
  }
  for (let y=71;y<88;y++) {
    const r=(y-71)*2+8;
    box(71-r,y,r*2,1,purple);
    for (let x=71-r;x<71+r;x+=3) if ((x+y)%2) box(x,y,1,1,shadow);
  }
  for (let i=0;i<16;i++) {
    box(10+i*10,80+i%6,4,1,shadow);
    box(7+i*11,83+i%3,2,1,light);
  }
}

export function PixelScene({ dusk = false }) {
  const ref = useRef(null);
  useEffect(() => {
    for (const canvas of ref.current.querySelectorAll('[data-layer]')) {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, 180, 88);
      school(ctx, dusk, canvas.dataset.layer);
    }
  }, [dusk]);
  return (
    <div ref={ref} className="pixel-scene" aria-hidden="true">
      {['sky', 'sun', 'building', 'birds'].map(layer => (
        <canvas key={layer} data-layer={layer} width="180" height="88"/>
      ))}
      <span className="clock-hand"/>
      <Student/>
    </div>
  );
}

export function Student({ pose }) {
  const ref = useRef(null);
  useEffect(() => {
    const ctx = ref.current.getContext('2d');
    ctx.clearRect(0, 0, 24, 26);
    sprite(ctx, pose ? 3 : 0, 0);
    if (!pose) return;
    const block = (x, y, w, h, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, h);
    };
    if (pose === 2) {
      block(17, 12, 5, 5, ink);
      block(17, 13, 4, 3, cream);
      block(21, 11, 3, 4, ink);
      block(22, 12, 2, 2, colors.s);
      block(22, 9, 1, 3, colors.s);
    } else {
      const x = pose === 1 ? 14 : 3;
      block(x, 13, 7, 8, ink);
      block(x + 1, 14, 5, 6, pose === 1 ? '#ffd080' : cream);
      block(x + 2, 15, 3, 1, purple);
      block(x + 2, 17, 3, 1, purple);
      block(x + 4, 18, 2, 2, colors.s);
    }
  }, [pose]);
  return <canvas aria-hidden="true" className="student" width={pose ? 24 : 18} height="26" ref={ref}/>;
}

export function Medal({ finish }) {
  const color = finish === 'champion' ? gold : finish === 'finalist' ? '#ded8ff' : '#ff9860';
  return (
    <svg className="medal" viewBox="0 0 32 36" shapeRendering="crispEdges" aria-hidden="true">
      <path fill={red} d="M3 1h10l6 17H9ZM19 1h10l-6 17H13Z"/>
      <path fill={cream} d="M6 1h3l6 16h-3ZM23 1h3l-6 16h-3Z"/>
      <path fill="#632437" d="M11 12h10v2h5v3h3v5h2v6h-2v4h-3v2h-5v2H11v-2H6v-2H3v-4H1v-6h2v-5h3v-3h5Z"/>
      <path fill={color} d="M11 13h10v2h5v3h2v5h1v4h-2v4h-4v2H9v-2H5v-4H3v-5h2v-5h3v-2h3Z"/>
      <path fill={cream} d="M10 15h8v1h-8zM7 17h3v1H7zM5 19h2v4H5z"/>
      <path fill={shadow} d="M14 18h4v4h5v3h-3v2h-1v4h-2v-2h-2v2h-2v-4h-1v-2H9v-3h5Z"/>
    </svg>
  );
}
