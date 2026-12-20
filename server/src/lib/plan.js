// Same planning rules as Assignments 1 and 2, now computed by the API.
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
module.exports = function summarise(trip, stops) {
  const month = new Date(trip.startDate).getUTCMonth() + 1;
  const stay = stops.reduce((s, d) => s + d.minDays, 0);
  const needed = stay + stops.length;
  const cost = stops.reduce((s, d) => s + d.costPerDay * d.minDays, 0) * trip.people;
  const drive = stops.reduce((s, d) => s + d.driveHours, 0);
  const alerts = [];
  if (needed > trip.days) alerts.push({ level: 'bad', text: `Time conflict: you need ${needed} days but planned ${trip.days}.` });
  if (cost > trip.budget) alerts.push({ level: 'bad', text: `Over budget by PKR ${(cost - trip.budget).toLocaleString('en-PK')}.` });
  stops.filter(d => !d.months.includes(month)).forEach(d => alerts.push({ level: 'bad', text: `Season conflict: ${d.name} is usually closed or unsafe in ${MONTHS[month - 1]}.` }));
  if (stops.some(d => d.altitude >= 4000)) alerts.push({ level: 'warn', text: 'High altitude stop (4000 m+): allow time to acclimatise.' });
  if (stops.length && drive / stops.length > 14) alerts.push({ level: 'warn', text: 'Long drives: consider a flight to Gilgit/Skardu or overnight breaks.' });
  if (!alerts.some(a => a.level === 'bad')) alerts.unshift({ level: 'ok', text: 'No conflicts found. Your itinerary fits your days, budget and season.' });
  return { daysNeeded: needed, cost, driveHours: drive, alerts };
};
