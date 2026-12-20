import { useEffect, useState } from 'react';
import { api, errorText } from '../api.js';
import { fmt } from '../lib/plan.js';
import Status from './Status.jsx';

// NEW FEATURE: summary dashboard (MongoDB aggregation). Travellers see their own numbers, admins see everyone's.
export default function Dashboard({ version }) {
  const [s, setS] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    const ctl = new AbortController();
    api('GET', '/summary', null, ctl.signal).then(d => { setS(d); setErr(''); }).catch(e => { if (e.name !== 'AbortError') setErr(errorText(e)); });
    return () => ctl.abort();
  }, [version]);
  return (
    <section id="dashboard" aria-labelledby="h-dash">
      <h2 id="h-dash">5. Summary dashboard {s && <span className="badge">{s.scope === 'all' ? 'All users' : 'My trips'}</span>}</h2>
      {err && <Status kind="error">Could not load summary: {err}</Status>}
      {!s && !err && <Status kind="loading">Loading summary...</Status>}
      {s && (<>
        <ul className="stats">
          <li><strong>{s.trips}</strong>Trips</li><li><strong>{fmt(s.totalBudget)}</strong>Total budget</li>
          <li><strong>{s.avgDays}</strong>Average days</li><li><strong>{s.travellers}</strong>Travellers</li>
        </ul>
        <h3>Most chosen destinations</h3>
        {s.popular.length === 0 ? <Status kind="empty">No trips yet, so there is nothing to summarise.</Status>
          : <ul className="bars">{s.popular.map(p => <li key={p.name}><span>{p.name} <small>({p.region})</small></span><strong>{p.count}</strong></li>)}</ul>}
      </>)}
    </section>
  );
}
