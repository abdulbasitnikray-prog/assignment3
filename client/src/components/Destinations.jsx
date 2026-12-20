import { useEffect, useState } from 'react';
import { api, errorText } from '../api.js';
import Status from './Status.jsx';
import DestinationCard from './DestinationCard.jsx';

// Search + filter against GET /api/destinations. Prefs (region, max cost) are kept in localStorage.
const loadPrefs = () => { try { return JSON.parse(localStorage.getItem('np_prefs') || '{}'); } catch { return {}; } };

export default function Destinations({ month, stops, onAdd, onLoaded, version }) {
  const p = loadPrefs();
  const [q, setQ] = useState('');
  const [region, setRegion] = useState(p.region || 'all');
  const [maxCost, setMaxCost] = useState(p.maxCost || 15000);
  const [openOnly, setOpenOnly] = useState(false);
  const [state, setState] = useState({ status: 'loading', list: [], error: '' });

  useEffect(() => { try { localStorage.setItem('np_prefs', JSON.stringify({ region, maxCost })); } catch { /* ignore */ } }, [region, maxCost]);

  useEffect(() => {
    const ctl = new AbortController();
    setState(s => ({ ...s, status: 'loading' }));
    const params = new URLSearchParams({ q, region, maxCost });
    if (openOnly && month) params.set('month', month);
    api('GET', `/destinations?${params}`, null, ctl.signal)
      .then(({ destinations }) => { onLoaded(destinations); setState({ status: destinations.length ? 'ok' : 'empty', list: destinations, error: '' }); })
      .catch(e => { if (e.name !== 'AbortError') setState({ status: 'error', list: [], error: errorText(e) }); });
    return () => ctl.abort();
  }, [q, region, maxCost, openOnly, month, version]);   // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section id="explore" aria-labelledby="h-explore">
      <h2 id="h-explore">2. Explore destinations</h2>
      <div className="filters">
        <div className="field"><label htmlFor="search">Search by name</label><input id="search" type="search" placeholder="e.g. Hunza" value={q} onChange={e => setQ(e.target.value)} /></div>
        <div className="field"><label htmlFor="region">Region</label>
          <select id="region" value={region} onChange={e => setRegion(e.target.value)}><option value="all">All regions</option><option>Gilgit-Baltistan</option><option>Khyber Pakhtunkhwa</option></select></div>
        <div className="field"><label htmlFor="maxCost">Max cost per person per day: {maxCost} PKR</label>
          <input id="maxCost" type="range" min="6000" max="15000" step="500" value={maxCost} onChange={e => setMaxCost(e.target.value)} /></div>
        <div className="field check"><input id="openOnly" type="checkbox" checked={openOnly} onChange={e => setOpenOnly(e.target.checked)} /><label htmlFor="openOnly">Only places open in my travel month</label></div>
      </div>
      {state.status === 'loading' && <Status kind="loading">Loading destinations...</Status>}
      {state.status === 'error' && <Status kind="error">Could not load destinations: {state.error}</Status>}
      {state.status === 'empty' && <Status kind="empty">No destinations match your filters. Try widening them.</Status>}
      {state.status === 'ok' && <Status kind="ok">{state.list.length} destination(s) shown.</Status>}
      <ul className="cards">{state.list.map(d => <DestinationCard key={d._id} d={d} month={month} added={stops.includes(d._id)} onAdd={onAdd} />)}</ul>
    </section>
  );
}
