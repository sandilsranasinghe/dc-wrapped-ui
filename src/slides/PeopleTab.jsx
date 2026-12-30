import './peopleTab.css';

export function PeopleTab({ slide }) {
  const { speaker, rows } = slide.data;
  const partner = slide.type === 'partners';
  const count = rows[0].count;
  const leaders = rows.filter(row => row.count === count);
  const unit = partner ? 'tournament' : 'round';
  return (
    <div className="s people-tab">
      <div className="tab-register">
        <header><span className="tab-file" aria-hidden="true"/> {partner ? 'Partner Tab' : 'Opponent Tab'}</header>
        <div className="tab-query"><i aria-hidden="true"/><span>{speaker}</span></div>
        <table>
          <thead><tr><th>{partner ? 'Partner' : 'Opponent'}</th><th>{partner ? 'Tournaments' : 'Rounds'}</th></tr></thead>
          <tbody>{rows.slice(0, 3).map(row => <tr key={row.id} data-leader={row.count === count}>
            <td>{row.name}</td><td>{row.count}</td>
          </tr>)}</tbody>
        </table>
      </div>
      <div className="tab-result">
        <p>{partner ? 'You teamed up with' : 'You faced'}</p>
        <h2>{leaders.map(row => row.name).join(' & ')}</h2>
        <div className="tab-total"><strong>{count}</strong><span>{unit}{count === 1 ? '' : 's'} {partner ? 'together' : 'across the floor'}{leaders.length > 1 && ' each'}</span></div>
      </div>
    </div>
  );
}
