import './rivals.css';

function Microphone() {
  return <span className="rival-mic" aria-hidden="true"><i/></span>;
}

export function RivalsSlide({ slide }) {
  const { speaker, rows, demo } = slide.data;
  const leaders = rows.filter(row => row.count === rows[0].count);
  const count = rows[0].count;
  const tied = leaders.length > 1;

  return (
    <div className="s rivals-story">
      <header className="rival-intro">
        {demo && <span className="rival-demo">Demo matchup - sample names and counts</span>}
        <h2 className="headline">{count === 1 ? 'First encounter' : 'Sworn rivals'}</h2>
      </header>
      <div className="rival-stage">
        <section className="rival-player rival-nameplate">
          <span className="rival-label">You</span>
          <h3>{speaker}</h3>
          <Microphone/>
        </section>
        <span className="rival-versus" aria-hidden="true">VS</span>
        <section className="rival-opponent rival-nameplate">
          <span className="rival-label">{tied ? 'Your rivals' : 'Your rival'}</span>
          {leaders.map(row => <h3 key={row.id}>{row.name}</h3>)}
          <Microphone/>
        </section>
      </div>
      <div className="rival-payoff">
        <strong>{count}</strong>
        <p>round{count === 1 ? '' : 's'} across the floor{tied ? ' with each' : ''}</p>
      </div>
    </div>
  );
}
