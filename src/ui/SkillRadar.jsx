import { fmt1 } from '../utils/format';
import './skillRadar.css';

const axes = [
  { key: 'content', label: 'Content', x: 150, y: 42, labelX: 150, labelY: 13, color: '#01cbcf' },
  { key: 'style', label: 'Style', x: 87, y: 151, labelX: 50, labelY: 158, color: '#fe546f' },
  { key: 'strategy', label: 'Strategy', x: 213, y: 151, labelX: 250, labelY: 158, color: '#ffd080' },
];
const skillIcons = {
  content: 'M0 2h6v1h4V2h6v11h-6v1H6v-1H0zM2 4v7h4V4zM10 4v7h4V4zM7 5v7h2V5z',
  style: 'M6 0h4v1h1v7h-1v1H6V8H5V1h1zM3 6h1v3h1v1h6V9h1V6h1v4h-1v1H9v3h3v2H4v-2h3v-3H4v-1H3z',
  strategy: 'M5 0h2v1h3v1h2v2h1v5h-2V6H8v2H6v1H3V6h1V4h1zM8 8h3v4h2v2H3v-2h2v-2h2zM2 14h12v2H2z',
};

const center = { x: 150, y: 114 };
const position = (axis, fraction) => ({
  x: center.x + (axis.x - center.x) * fraction,
  y: center.y + (axis.y - center.y) * fraction,
});
const polygon = points => points.map(point => point.x + ',' + point.y).join(' ');

export function SkillRadar({ categories }) {
  const rows = axes.map(axis => categories.find(row => row.key === axis.key));
  if (rows.some(row => row?.value == null || !(row.scale > 0))) return null;
  const points = axes.map((axis, i) => position(axis, Math.max(0, Math.min(1, rows[i].value / rows[i].scale))));
  const description = rows.map(row => row.label + ' ' + fmt1(row.value) + ' out of ' + row.scale).join(', ');
  return (
    <svg className="card-skill-radar" viewBox="0 0 300 190" role="img"
      aria-label={'Skill averages, each scaled to its own maximum. ' + description}>
      {[.25, .5, .75, 1].map(fraction =>
        <polygon key={fraction} className="radar-guide" fill="none" stroke="#75668f" strokeWidth="1" points={polygon(axes.map(axis => position(axis, fraction)))}/>)}
      {axes.map(axis => <line key={axis.key} className="radar-axis" stroke="#75668f" strokeWidth="1" strokeDasharray="2 3" x1={center.x} y1={center.y} x2={axis.x} y2={axis.y}/>)}
      <polygon className="radar-shape" fill="#01cbcf" fillOpacity="0.18" stroke="#01cbcf" strokeWidth="2" strokeLinejoin="bevel" points={polygon(points)}/>
      {points.map((point, i) => <rect key={axes[i].key} x={point.x - 2} y={point.y - 2} width="4" height="4" fill={axes[i].color}/>)}
      {axes.map(axis => <g key={axis.key}
        transform={'translate(' + (axis.labelX - 16) + ' ' + (axis.labelY - 8) + ') scale(2)'}
        fill={axis.color} shapeRendering="crispEdges" aria-hidden="true">
        <path d={skillIcons[axis.key]}/>
      </g>)}
    </svg>
  );
}
