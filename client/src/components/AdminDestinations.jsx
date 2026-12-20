import { useEffect, useState } from 'react';
import { api, errorText } from '../api.js';
import { MONTHS, fmt } from '../lib/plan.js';
import Status from './Status.jsx';

const EMPTY = { name: '', region: 'Gilgit-Baltistan', driveHours: 10, minDays: 2, costPerDay: 10000, altitude: 2000, note: '', image: '', months: [] };

// Role-aware: rendered and allowed only for admins (the API enforces the same rule with a 403 for everyone else)
export default function AdminDestinations({ onChanged }) {
  const [list, setList] = useState([]);
  const [f, setF] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [msg, setMsg] = useState(null);
  const load = () => api('GET', '/destinations').then(d => setList(d.destinations)).catch(e => setMsg({ kind: 'error', text: errorText(e) }));
  useEffect(() => { load(); }, []);
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const toggle = m => setF({ ...f, months: f.months.includes(m) ? f.months.filter(x => x !== m) : [...f.months, m] });

  async function submit(e) {
    e.preventDefault();
    const body = { ...f, driveHours: +f.driveHours, minDays: +f.minDays, costPerDay: +f.costPerDay, altitude: +f.altitude };
    try {
      await api(editId ? 'PUT' : 'POST', editId ? `/destinations/${editId}` : '/destinations', body);
      setMsg({ kind: 'ok', text: editId ? 'Destination updated.' : 'Destination added.' });
      setF(EMPTY); setEditId(null); load(); onChanged();
    } catch (err) { setMsg({ kind: 'error', text: errorText(err) }); }
  }
  async function remove(d) {
    if (!window.confirm(`Delete ${d.name}?`)) return;
    try { await api('DELETE', `/destinations/${d._id}`); setMsg({ kind: 'ok', text: 'Destination deleted.' }); load(); onChanged(); }
    catch (err) { setMsg({ kind: 'error', text: errorText(err) }); }
  }
  return (
    <section id="admin" aria-labelledby="h-admin">
      <h2 id="h-admin">6. Admin: manage destinations</h2>
      <form onSubmit={submit}>
        <div className="field"><label htmlFor="d-name">Name</label><input id="d-name" required minLength="2" maxLength="80" value={f.name} onChange={set('name')} /></div>
        <div className="field"><label htmlFor="d-region">Region</label><select id="d-region" value={f.region} onChange={set('region')}><option>Gilgit-Baltistan</option><option>Khyber Pakhtunkhwa</option></select></div>
        <div className="field"><label htmlFor="d-drive">Drive hours</label><input id="d-drive" type="number" min="1" max="40" required value={f.driveHours} onChange={set('driveHours')} /></div>
        <div className="field"><label htmlFor="d-days">Minimum days</label><input id="d-days" type="number" min="1" max="14" required value={f.minDays} onChange={set('minDays')} /></div>
        <div className="field"><label htmlFor="d-cost">Cost per person per day (PKR)</label><input id="d-cost" type="number" min="1000" max="100000" required value={f.costPerDay} onChange={set('costPerDay')} /></div>
        <div className="field"><label htmlFor="d-alt">Altitude (m)</label><input id="d-alt" type="number" min="0" max="9000" required value={f.altitude} onChange={set('altitude')} /></div>
        <div className="field"><label htmlFor="d-note">Short note</label><input id="d-note" required maxLength="200" value={f.note} onChange={set('note')} /></div>
        <div className="field"><label htmlFor="d-img">Image file name (in /images, optional)</label><input id="d-img" value={f.image} onChange={set('image')} /></div>
        <fieldset className="months"><legend>Open months</legend>
          {MONTHS.map((m, i) => <label key={m}><input type="checkbox" checked={f.months.includes(i + 1)} onChange={() => toggle(i + 1)} />{m}</label>)}</fieldset>
        <button type="submit">{editId ? 'Update destination' : 'Add destination'}</button>
        {editId && <button type="button" className="secondary" onClick={() => { setEditId(null); setF(EMPTY); }}>Cancel edit</button>}
      </form>
      {msg && <Status kind={msg.kind}>{msg.text}</Status>}
      <ul className="bars">{list.map(d => (
        <li key={d._id}><span>{d.name} · {fmt(d.costPerDay)}/day</span>
          <span className="row"><button type="button" onClick={() => { setEditId(d._id); setF({ ...d }); window.scrollTo({ top: document.getElementById('admin').offsetTop, behavior: 'smooth' }); }} aria-label={`Edit ${d.name}`}>Edit</button>
            <button type="button" className="secondary" onClick={() => remove(d)} aria-label={`Delete ${d.name}`}>Delete</button></span></li>))}</ul>
    </section>
  );
}
