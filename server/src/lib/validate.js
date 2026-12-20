const mongoose = require('mongoose');
// Strict type checks: objects such as {"$gt": ""} are rejected (NoSQL-injection defence).
const str = (v, min, max) => (typeof v === 'string' && v.trim().length >= min && v.trim().length <= max ? v.trim() : null);
const int = (v, min, max) => {
  const n = typeof v === 'string' && /^\d+$/.test(v) ? Number(v) : v;
  return Number.isInteger(n) && n >= min && n <= max ? n : null;
};
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateRegister(b = {}) {
  const e = {};
  const name = str(b.name, 2, 60); if (!name) e.name = 'Name must be 2 to 60 characters.';
  const email = str(b.email, 3, 100); if (!email || !EMAIL.test(email)) e.email = 'Enter a valid email address.';
  const pw = typeof b.password === 'string' && b.password.length >= 8 && b.password.length <= 72 && /[A-Za-z]/.test(b.password) && /\d/.test(b.password) ? b.password : null;
  if (!pw) e.password = 'Password must be 8 to 72 characters with a letter and a number.';
  return { e, clean: { name, email: email && email.toLowerCase(), password: pw } };
}
function validateTrip(b = {}) {
  const e = {};
  const traveller = str(b.traveller, 2, 60); if (!traveller) e.traveller = 'Name must be 2 to 60 characters.';
  const email = str(b.email, 3, 100); if (!email || !EMAIL.test(email)) e.email = 'Enter a valid email address.';
  let startDate = null;
  if (typeof b.startDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(b.startDate)) {
    const d = new Date(b.startDate + 'T00:00:00Z');
    if (!isNaN(d) && d.toISOString().slice(0, 10) === b.startDate) startDate = d;
  }
  if (!startDate) e.startDate = 'Enter a valid start date.';
  const days = int(b.days, 2, 14); if (days === null) e.days = 'Days must be 2 to 14.';
  const people = int(b.people, 1, 12); if (people === null) e.people = 'Travellers must be 1 to 12.';
  const budget = int(b.budget, 10000, 10000000); if (budget === null) e.budget = 'Budget must be at least 10000.';
  let stops = null;
  if (!Array.isArray(b.stops) || b.stops.length < 1 || b.stops.length > 8 || !b.stops.every(s => typeof s === 'string' && mongoose.isValidObjectId(s))) e.stops = 'Choose 1 to 8 valid destinations.';
  else stops = [...new Set(b.stops)];
  return { e, clean: { traveller, email, startDate, days, people, budget, stops } };
}
function validateDestination(b = {}) {
  const e = {};
  const name = str(b.name, 2, 80); if (!name) e.name = 'Name must be 2 to 80 characters.';
  const region = ['Gilgit-Baltistan', 'Khyber Pakhtunkhwa'].includes(b.region) ? b.region : null; if (!region) e.region = 'Choose a valid region.';
  const driveHours = int(b.driveHours, 1, 40); if (driveHours === null) e.driveHours = 'Drive hours must be 1 to 40.';
  const minDays = int(b.minDays, 1, 14); if (minDays === null) e.minDays = 'Minimum days must be 1 to 14.';
  const costPerDay = int(b.costPerDay, 1000, 100000); if (costPerDay === null) e.costPerDay = 'Cost per day must be 1000 to 100000.';
  const altitude = int(b.altitude, 0, 9000); if (altitude === null) e.altitude = 'Altitude must be 0 to 9000.';
  const note = str(b.note, 2, 200); if (!note) e.note = 'Note must be 2 to 200 characters.';
  const months = Array.isArray(b.months) && b.months.length && b.months.every(m => int(m, 1, 12) !== null) ? [...new Set(b.months.map(Number))].sort((a, c) => a - c) : null;
  if (!months) e.months = 'Choose at least one month (1-12).';
  const image = typeof b.image === 'string' && /^[\w &.-]{0,100}$/.test(b.image) ? b.image : '';
  return { e, clean: { name, region, driveHours, minDays, costPerDay, altitude, note, months, image } };
}
const escapeRegex = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
module.exports = { validateRegister, validateTrip, validateDestination, escapeRegex, int };
