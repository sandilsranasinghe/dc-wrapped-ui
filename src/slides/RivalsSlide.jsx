import './rivals.css';

export function RivalsSlide({ slide }) {
  const { speaker, rows } = slide.data;
  const count = rows[0].count;
  const leaders = rows.filter(row => row.count === count);
  const tied = leaders.length > 1;
  return <div className="s rivals-story">
    <header className="rival-intro">
      <p className="eyebrow">Across the floor</p>
      <h2 className="headline">{count === 1 ? 'First encounter' : 'Sworn rivals'}</h2>
    </header>
    <div className="rival-stage">
      <section className="rival-player rival-nameplate">
        <span className="rival-label">You</span>
        <h3>{speaker}</h3>
      </section>
      <span className="rival-versus" aria-hidden="true">VS</span>
      <section className="rival-opponent rival-nameplate">
        <span className="rival-label">{tied ? 'Your rivals' : 'Your rival'}</span>
        {leaders.map(row => <h3 key={row.id}>{row.name}</h3>)}
      </section>
    </div>
    <div className="head-to-head-records">
      {leaders.map(row => {
        const valid = Number.isInteger(row.wins) && Number.isInteger(row.losses) && row.wins >= 0 && row.losses >= 0 && row.wins + row.losses > 0 && row.wins + row.losses <= row.count;
        if (!valid) return <div className="rival-payoff" key={row.id}><strong>{count}</strong><p>round{count === 1 ? '' : 's'} across the floor{tied ? ' with ' + row.name : ''}</p></div>;
        const total = row.wins + row.losses;
        const pct = Math.round(100 * row.wins / total);
        return <section className="head-to-head" key={row.id}>
          {tied && <h3>{row.name}</h3>}
          <div className="matchup-labels"><span>You <b>{pct}%</b></span><span className="matchup-rounds"><strong>{row.count}</strong> round{row.count === 1 ? '' : 's'}</span><span>{tied?row.name:'Rival'} <b>{100-pct}%</b></span></div>
          <div className="matchup-meter">
          <div className="matchup-bar" role="img" aria-label={row.count+' encounters. '+speaker+' won '+row.wins+' and '+row.name+' won '+row.losses+' of '+total+' recorded results'}>
            <i style={{width:100*row.wins/total+'%'}}/><i style={{width:100*row.losses/total+'%'}}/>
          </div>
          </div>
          {total<row.count&&<p className="matchup-coverage">Based on {total} recorded results from {row.count} encounters</p>}
        </section>;
      })}
    </div>
  </div>;
}
