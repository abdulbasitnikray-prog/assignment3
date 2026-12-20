import { useEffect, useState } from 'react';
import { api, setToken, hasToken } from './api.js';
import { monthOf } from './lib/plan.js';
import Auth from './components/Auth.jsx';
import Destinations from './components/Destinations.jsx';
import TripBuilder from './components/TripBuilder.jsx';
import SavedTrips from './components/SavedTrips.jsx';
import Dashboard from './components/Dashboard.jsx';
import AdminDestinations from './components/AdminDestinations.jsx';

const BLANK = { traveller: '', email: '', startDate: '', days: 7, people: 2, budget: 150000 };

export default function App() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(!hasToken());
  const [form, setForm] = useState(BLANK);
  const [stops, setStops] = useState([]);          // chosen destination ids
  const [catalog, setCatalog] = useState(() => new Map());
  const [editing, setEditing] = useState(null);
  const [version, setVersion] = useState(0);       // bump to refresh lists after a change
  const bump = () => setVersion(v => v + 1);

  useEffect(() => {                                 // restore session from the stored token
    if (!hasToken()) return;
    api('GET', '/auth/me').then(d => setUser(d.user)).catch(() => setToken(null)).finally(() => setReady(true));
  }, []);

  const remember = list => setCatalog(prev => { const m = new Map(prev); list.forEach(d => m.set(d._id, d)); return m; });
  const reset = () => { setForm(BLANK); setStops([]); setEditing(null); };
  const logout = () => { setToken(null); setUser(null); reset(); };
  const add = d => { remember([d]); setStops(s => (s.includes(d._id) ? s : [...s, d._id])); };
  const edit = t => {
    remember(t.stops);
    setForm({ traveller: t.traveller, email: t.email, startDate: t.startDate, days: t.days, people: t.people, budget: t.budget });
    setStops(t.stops.map(s => s._id)); setEditing(t.id);
    location.hash = '#details';
  };

  if (!ready) return <p className="state loading" role="status">Loading...</p>;
  return (
    <>
      <a className="skip" href="#details">Skip to planner</a>
      <header>
        <h1>Northern Areas Itinerary Planner</h1>
        <p>Plan a trip from Islamabad to Pakistan's northern valleys: pick places, check season and time conflicts, and see your cost. Log in to save trips.</p>
        <nav aria-label="Sections">
          <a href="#details">1. Trip details</a> <a href="#explore">2. Explore</a> <a href="#itinerary">3. Itinerary</a>
          {user && <><a href="#saved">4. Saved trips</a> <a href="#dashboard">5. Dashboard</a></>}
          {user?.role === 'admin' && <a href="#admin">6. Admin</a>}
        </nav>
        <div className="userbar">
          {user ? <><span>Signed in as {user.name}</span><span className="badge">{user.role}</span><button type="button" className="secondary" onClick={logout}>Log out</button></> : <a href="#account" style={{ color: '#fff' }}>Log in or register</a>}
        </div>
      </header>
      <main>
        <TripBuilder form={form} setForm={setForm} catalog={catalog} stops={stops} setStops={setStops} editing={editing} user={user}
          onSaved={() => { reset(); bump(); }} onCancel={reset} />
        <Destinations month={monthOf(form.startDate)} stops={stops} onAdd={add} onLoaded={remember} version={version} />
        {user ? (<>
          <SavedTrips user={user} version={version} onEdit={edit} onChanged={bump} />
          <Dashboard version={version} />
          {user.role === 'admin' && <AdminDestinations onChanged={bump} />}
        </>) : <Auth onAuth={u => { setUser(u); setForm(f => ({ ...f, traveller: u.name, email: u.email })); }} />}
      </main>
      <footer><p>Sample data is approximate and for coursework only. Check road and weather advisories before travelling.</p></footer>
    </>
  );
}
