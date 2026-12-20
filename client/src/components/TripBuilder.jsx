import { useState } from 'react';
import { api, errorText } from '../api.js';
import { plan, fmt, monthOf } from '../lib/plan.js';
import Status from './Status.jsx';
import Alerts from './Alerts.jsx';

export default function TripBuilder({ form, setForm, catalog, stops, setStops, editing, user, onSaved, onCancel }) {
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const list = stops.map(id => catalog.get(id)).filter(Boolean);
  const p = list.length ? plan({ ...form, days: +form.days, people: +form.people, budget: +form.budget }, list) : null;
  const set = k => e => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    if (!user) return setMsg({ kind: 'error', text: 'Please log in or register to save trips.' });
    setBusy(true); setMsg({ kind: 'loading', text: 'Saving...' });
    try {
      const body = { ...form, days: +form.days, people: +form.people, budget: +form.budget, stops };
      await api(editing ? 'PUT' : 'POST', editing ? `/trips/${editing}` : '/trips', body);
      setMsg({ kind: 'ok', text: editing ? 'Trip updated.' : 'Trip saved.' });
      onSaved();
    } catch (err) { setMsg({ kind: 'error', text: errorText(err) }); } finally { setBusy(false); }
  }

  return (
    <>
      <section id="details" aria-labelledby="h-details">
        <h2 id="h-details">1. Your trip details</h2>
        <form id="tripForm" onSubmit={submit}>
          <div className="field"><label htmlFor="traveller">Traveller name</label><input id="traveller" required minLength="2" maxLength="60" autoComplete="name" value={form.traveller} onChange={set('traveller')} /></div>
          <div className="field"><label htmlFor="email">Email</label><input id="email" type="email" required maxLength="100" autoComplete="email" value={form.email} onChange={set('email')} /></div>
          <div className="field"><label htmlFor="start">Start date</label><input id="start" type="date" required min={new Date().toISOString().slice(0, 10)} value={form.startDate} onChange={set('startDate')} /></div>
          <div className="field"><label htmlFor="days">Trip length (days, 2-14)</label><input id="days" type="number" min="2" max="14" required value={form.days} onChange={set('days')} /></div>
          <div className="field"><label htmlFor="people">Travellers (1-12)</label><input id="people" type="number" min="1" max="12" required value={form.people} onChange={set('people')} /></div>
          <div className="field"><label htmlFor="budget">Total budget (PKR)</label><input id="budget" type="number" min="10000" step="1000" required value={form.budget} onChange={set('budget')} /></div>
        </form>
      </section>
      <section id="itinerary" aria-labelledby="h-it">
        <h2 id="h-it">3. Your itinerary {editing && <span className="badge">Editing</span>}</h2>
        {!list.length && <p>No stops yet. Add destinations from the list below.</p>}
        <ol id="stops">{list.map(d => (
          <li key={d._id}>{d.name} ({d.minDays} days)
            <button type="button" className="secondary" aria-label={`Remove ${d.name}`} onClick={() => setStops(stops.filter(i => i !== d._id))}>Remove</button></li>))}</ol>
        {p && (
          <div>
            <h3>Trip summary</h3>
            <dl><dt>Days needed</dt><dd>{p.needed} ({p.stay} stay + {list.length} transfer) of {form.days} available</dd>
              <dt>Estimated cost</dt><dd>{fmt(p.cost)} for {form.people} traveller(s)</dd>
              <dt>Driving from Islamabad</dt><dd>{p.drive} hours one-way, combined</dd></dl>
            <Alerts alerts={p.alerts} />
          </div>)}
        <div className="row">
          <button type="submit" form="tripForm" disabled={busy}>{editing ? 'Update trip' : 'Save trip'}</button>
          {list.length > 0 && <button type="button" className="secondary" onClick={() => setStops([])}>Clear itinerary</button>}
          {editing && <button type="button" className="secondary" onClick={onCancel}>Cancel edit</button>}
        </div>
        {!user && <Status kind="empty">Log in to save your trip.</Status>}
        {msg && <Status kind={msg.kind}>{msg.text}</Status>}
      </section>
    </>
  );
}
export { monthOf };
