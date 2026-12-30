// Complete drawings keep the silhouette, folds and emblem moving together.
const poses = [
  {
    cloth: 'M27 7h11v2h11V8h11v19H49v2H38v-2H27z',
    light: 'M27 7h11v2h11V8h11v3H49v1H38v-2H27z',
    fold: 'M37 10h3v16h-3zM48 12h2v14h-2z',
    lift: 0,
  },
  {
    cloth: 'M27 7h9v1h10v2h8V9h7v17h-7v2H44v1h-9v-2h-8z',
    light: 'M27 7h9v1h10v2h8V9h7v3h-7v1h-9v-2h-9v-1h-9z',
    fold: 'M35 10h3v16h-3zM45 13h3v14h-3z',
    lift: 0,
  },
  {
    cloth: 'M27 7h8V6h9v2h9v3h7v17h-8v-1h-8v2h-9v-2h-8z',
    light: 'M27 7h8V6h9v2h9v3h7v3h-8v-3h-9V9h-8v1h-8z',
    fold: 'M34 10h3v16h-3zM43 11h3v15h-3z',
    lift: -1,
  },
  {
    cloth: 'M27 7h10V5h10v2h8v3h5v18h-6v-2h-9v2h-8v-1H27z',
    light: 'M27 7h10V5h10v2h8v3h5v3h-6v-3h-8V8h-8v2H27z',
    fold: 'M37 9h3v17h-3zM46 10h3v14h-3z',
    lift: -1,
  },
  {
    cloth: 'M27 7h12V6h9V5h9v2h3v19h-4v-1h-8v2H38v1H27z',
    light: 'M27 7h12V6h9V5h9v2h3v3h-4V8h-7v1H39v1H27z',
    fold: 'M39 10h3v16h-3zM49 9h3v14h-3z',
    lift: 0,
  },
  {
    cloth: 'M27 7h11v1h10V6h9V5h3v19h-4v1h-8v3H38v-1H27z',
    light: 'M27 7h11v1h10V6h9V5h3v3h-3v1h-8v2H38v-1H27z',
    fold: 'M38 11h3v15h-3zM48 10h3v15h-3z',
    lift: 1,
  },
];

export function FlagCloth({ icon, initial }) {
  return (
    <g className="flag-cloth">
      {poses.map((pose, i) => (
        <g className={'flag-frame flag-frame-' + i} key={i}>
          <path fill="#ffd080" d={pose.cloth}/>
          <path fill="#ffe7a4" d={pose.light}/>
          <path fill="#e9ac65" d={pose.fold}/>
          {icon
            ? <path d={icon} transform={'translate(37 ' + (12 + pose.lift) + ')'} fill="#39233b" fillRule="evenodd"/>
            : <text x="43" y={23 + pose.lift} textAnchor="middle" fontSize="14" fill="#39233b">{initial}</text>}
        </g>
      ))}
    </g>
  );
}
