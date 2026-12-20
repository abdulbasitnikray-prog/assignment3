import { useEffect, useState } from 'react';
import { api, errorText } from '../api.js';
import { fmt } from '../lib/plan.js';
import Status from './Status.jsx';
import Alerts from './Alerts.jsx';

export default function SavedTrips({ user, version, onEdit, onChanged }) {
  const [state, setState] = useState({ status: 'loading', trips: [], error: '' });
  const [all, setAll] = useState(false);
  const [note, setNote] = useState(null);
  const admin = user.role === 'admin';

  useEffect(() => {
    const ctl = new AbortController();
    setState(s => ({ ...s, status: 'loading' }));
    api('GET', `/trips${admin && all ? '?all=1' : ''}`, null, ctl.signal)
      .then(({ trips }) => setState({ status: trips.length ? 'ok' : 'empty', trips, error: '' }))
      .catch(e => { if (e.name !== 'AbortError') setState({ status: 'error', trips: [], error: errorText(e) }); });
    return () => ctl.abort();
  }, [version, all, admin]);

  async function remove(t) {
    if (!window.confirm('Delete this trip?')) return;
    try { await api('DELETE', `/trips/${t.id}`); setNote({ kind: 'ok', text: 'Trip deleted.' }); onChanged(); }
    catch (e) { setNote({ kind: 'error', text: 'Delete failed: ' + errorText(e) }); }
  }
  return (
    <section id="saved" aria-labelledby="h-saved">
      <h2 id="h-saved">4. Saved trips</h2>
      {admin && <label className="switch"><input type="checkbox" checked={all} onChange={e => setAll(e.target.checked)} /> Admin: show every user's trips</label>}
      {state.status === 'loading' && <Status kind="loading">Loading saved trips...</Status>}
      {state.status === 'error' && <Status kind="error">Could not load trips: {state.error}</Status>}
      {state.status === 'empty' && <Status kind="empty">No saved trips yet. Build one above and press Save trip.</Status>}
      {state.status === 'ok' && <Status kind="ok">{state.trips.length} saved trip(s).</Status>}
      {note && <Status kind={note.kind}>{note.text}</Status>}
      <ul id="trips">{state.trips.map(t => (
        <li key={t.id}>
          <h3>{t.traveller} - {t.startDate}</h3>
          <p>{t.days} days · {t.people} traveller(s) · budget {fmt(t.budget)}</p>
          <p>Stops: {t.stops.map(s => s.name).join(', ')}</p>
          <p>Needs {t.summary.daysNeeded} days · cost {fmt(t.summary.cost)} · {t.summary.driveHours} h driving one-way</p>
          <Alerts alerts={t.summary.alerts} />
          <div className="row">
            <button type="button" aria-label={`Edit trip for ${t.traveller}`} onClick={() => onEdit(t)}>Edit</button>
            <button type="button" className="secondary" aria-label={`Delete trip for ${t.traveller}`} onClick={() => remove(t)}>Delete</button>
          </div>
        </li>))}</ul>
    </section>
  );
}
