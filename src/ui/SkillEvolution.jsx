// Each sprite has a solid outline, a two-tone stage and a fully shaded finish.
// The same SVG travels into the matching comparison row on the next slide.
function Knight() {
  return (
    <g transform="translate(32 0) scale(-1 1)">
      <path fill="#ffd080" d="M10 1h3v2h6v1h3v2h2v3h2v4h1v9h-2v2h2v3h2v4H4v-4h2v-3h2v-3h2v-2h2v-2H9v2H4v-1H2v-5h2v-2h2V9h2V6h2z"/>
      <g className="skill-facets">
        <path fill="#3a3264" d="M11 3h1v2h3V4h4v1h3v2h1v2h2v4h1v8h-2v3H9v-2h2v-2h2v-2h2v-4h-2v2H8v2H5v-1H3v-3h2v-2h2v-2h2V7h2zM7 25h19v2H7zM5 28h23v2H5z"/>
        <path fill="#ffd080" d="M12 6h5v1h2v2h2v4h1v6h-1v3h-9v-1h2v-2h2v-2h1v-5h-3v1h-2v1H7v2H4v-2h2v-2h2v-2h2V8h2z"/>
        <path fill="#fe546f" d="M17 5h2v1h2v2h2v2h1v4h1v6h-2v-8h-1V9h-2V7h-3zM9 25h14v1H9zM6 28h21v1H6z"/>
      </g>
      <g className="skill-details">
        <path fill="#b60862" d="M15 7h3v2h2v4h1v6h-2v2h-4v-1h2v-2h1v-3h1v-4h-2V9h-2zM9 12h4v1H9z"/>
        <path fill="#fffdff" d="M12 6h3v1h-2v2h-3V8h2zM8 10h2v2H8zM5 13h3v1H5zM15 20h2v1h-2v1h-3v-1h3zM7 25h6v1H7zM5 28h5v1H5zM18 4h2v1h-2z"/>
        <path fill="#170f26" d="M12 9h3v1h-1v1h-2zM5 15h1v1H5zM19 22h3v1h-3z"/>
        <path fill="#ffd080" d="M8 12h1v2h1v2H9v-1H8zM17 13h2v2h-2zM14 23h5v1h1v3h-1v1h-5v-1h-1v-3h1z"/>
        <path fill="#df0772" d="M15 24h3v3h-3z"/><path fill="#fffdff" d="M15 24h1v1h-1z"/>
      </g>
    </g>
  );
}

function Book() {
  return (
    <>
      <path fill="#ffd080" d="M1 7h3V4h8v1h3v1h2V5h3V4h8v3h3v19H20v1h-2v1h-4v-1h-2v-1H1z"/>
      <g className="skill-facets">
        <path fill="#252244" d="M2 8h4v12h20V8h4v17H19v1h-6v-1H2z"/>
        <path fill="#01cbcf" d="M2 9h2v13h8v1h2v1H2zM30 9h-2v13h-8v1h-2v1h12z"/>
        <path fill="#fffdff" d="M5 5h7v1h3v1h2V6h3V5h7v15h-7v1h-3v2h-2v-2h-3v-1H5z"/>
      </g>
      <g className="skill-details">
        <path fill="#e6ae79" d="M14 6h1v1h2V6h1v15h-1v2h-2v-2h-1zM5 18h7v1h2v2h-2v-1H5zM27 18h-7v1h-2v2h2v-1h7z"/>
        <path fill="#965365" d="M7 8h5v1H7zM7 11h6v1H7zM7 13h5v1H7zM7 15h3v1H7zM19 14h6v1h-6zM19 16h4v1h-4z"/>
        <path fill="#ed4455" d="M9 17h3v12h-1v-1h-1v1H9zM21 7h2v2h2v2h-2v2h-2v-2h-2V9h2z"/>
        <path fill="#ff9e7d" d="M21 9h2v2h-2zM9 17h1v8H9z"/>
        <path fill="#fff" d="M5 5h6v1H6v10H5zM20 5h7v11h-1V6h-6z"/>
      </g>
    </>
  );
}

function Microphone() {
  return (
    <>
      <path fill="#ffd080" d="M13 2h6v1h2v2h2v12h-2v2h-2v1h-6v-1h-2v-2H9V5h2V3h2zM6 12h2v6h2v2h2v1h8v-1h2v-2h2v-6h2v7h-2v2h-2v2h-4v4h5v1h2v3H7v-3h2v-1h5v-4h-4v-2H8v-2H6z"/>
      <g className="skill-facets">
        <path fill="#54213c" d="M13 3h6v1h2v2h1v10h-2v2h-2v1h-4v-1h-2v-2h-2V6h1V4h2zM8 29h16v1H8zM15 22h2v5h-2z"/>
        <path fill="#fe546f" d="M13 4h6v1h1v2h1v8h-2v2h-6v-2h-2V7h1V5h1zM10 28h12v1H10z"/>
      </g>
      <g className="skill-details">
        <path fill="#b60862" d="M18 5h2v2h1v8h-2v2h-4v-2h2V7h1z"/>
        <path fill="#fffdff" d="M13 4h5v1h-4v1h-1v8h-2V7h1V5h1zM6 12h1v5H6zM9 28h5v1H9zM14 23h1v3h-1z"/>
        <path fill="#3c1a39" d="M10 7h5v1h-5zM10 10h5v1h-5zM10 13h5v1h-5zM17 7h5v1h-5zM17 10h5v1h-5zM17 13h5v1h-5z"/>
        <path fill="#ffd080" d="M15 7h2v7h-2zM14 16h4v1h-4z"/>
        <path fill="#ff9e7d" d="M5 6h1v4H5zM2 4h1v2H2v4h1v2H1V4zM26 6h1v4h-1zM29 4h2v8h-2v-2h1V6h-1z"/>
      </g>
    </>
  );
}

const artwork = { strategy: Knight, content: Book, style: Microphone };

export function EvolvedSkill({ skill }) {
  const Sprite = artwork[skill];
  return (
    <svg className="evolved-skill" data-skill={skill} viewBox="0 0 32 32" shapeRendering="crispEdges">
      <Sprite/>
    </svg>
  );
}

export function SkillEvolution({ skill }) {
  return (
    <div className="ability" aria-hidden="true">
      <span className={`skill-icon skill-${skill}`}/>
      {Array.from({ length: 16 }, (_, i) => (
        <i key={i} style={{ '--angle': i * 22.5 + 'deg', '--delay': (i % 3) * 90 + 'ms' }}/>
      ))}
      <EvolvedSkill skill={skill}/>
      <svg className="skill-sparks" viewBox="0 0 64 32" fill="#ffcf6c" shapeRendering="crispEdges">
        <path d="M10 6h1v2h2v1h-2v2h-1V9H8V8h2zM50 21h1v2h2v1h-2v2h-1v-2h-2v-1h2z"/>
        <path fill="#fff3ce" d="M51 8h1v1h1v1h-1v1h-1v-1h-1V9h1zM13 24h1v1h1v1h-1v1h-1v-1h-1v-1h1z"/>
        <path d="M6 18h1v1H6zM56 15h1v1h-1zM45 4h1v1h-1zM16 14h1v1h-1z"/>
      </svg>
    </div>
  );
}
