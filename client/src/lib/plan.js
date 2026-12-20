export const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
export const fmt = n => 'PKR ' + Number(n).toLocaleString('en-PK');
export const monthOf = date => (date ? new Date(date + 'T00:00:00Z').getUTCMonth() + 1 : null);

/** Instant feedback in the browser; the API recalculates the same rules when a trip is saved. */
export function plan({ startDate, days, people, budget }, stops) {
  const month = monthOf(startDate);
  const stay = stops.reduce((s, d) => s + d.minDays, 0);
  const needed = stay + stops.length;
  const cost = stops.reduce((s, d) => s + d.costPerDay * d.minDays, 0) * people;
  const drive = stops.reduce((s, d) => s + d.driveHours, 0);
  const alerts = [];
  if (needed > days) alerts.push({ level: 'bad', text: `Time conflict: you need ${needed} days but planned ${days}. Remove a stop or add ${needed - days} day(s).` });
  if (cost > budget) alerts.push({ level: 'bad', text: `Over budget by ${fmt(cost - budget)}.` });
  if (month) stops.filter(d => !d.months.includes(month)).forEach(d => alerts.push({ level: 'bad', text: `Season conflict: ${d.name} is usually closed or unsafe in ${MONTHS[month - 1]}.` }));
  else alerts.push({ level: 'warn', text: 'Choose a start date to check seasons, days and budget.' });
  if (stops.some(d => d.altitude >= 4000)) alerts.push({ level: 'warn', text: 'High altitude stop (4000 m+): allow time to acclimatise.' });
  if (stops.length && drive / stops.length > 14) alerts.push({ level: 'warn', text: 'Long drives: consider a flight to Gilgit/Skardu or overnight breaks.' });
  if (!alerts.some(a => a.level === 'bad') && month) alerts.unshift({ level: 'ok', text: 'No conflicts found. Your itinerary fits your days, budget and season.' });
  return { needed, stay, cost, drive, alerts };
}
