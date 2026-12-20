import { MONTHS, fmt } from '../lib/plan.js';

export default function DestinationCard({ d, month, added, onAdd }) {
  const closed = month && !d.months.includes(month);
  return (
    <li>
      {d.image && <img className="destination-image" src={`/images/${encodeURIComponent(d.image)}`} alt={`${d.name} landscape`} loading="lazy" decoding="async" />}
      <h3>{d.name}</h3>
      <p>{d.note}</p>
      <p>
        <span className="tag">{d.region}</span> <span className="tag">{d.altitude} m</span>{' '}
        {month && <span className={`tag ${closed ? 'closed' : ''}`}>{closed ? 'Closed/unsafe in ' : 'Open in '}{MONTHS[month - 1]}</span>}
      </p>
      <p>{d.driveHours} h drive · min {d.minDays} days · {fmt(d.costPerDay)}/person/day</p>
      {onAdd && <button type="button" disabled={added} onClick={() => onAdd(d)} aria-label={`${added ? 'Added' : 'Add to itinerary'}: ${d.name}`}>{added ? 'Added' : 'Add to itinerary'}</button>}
    </li>
  );
}
