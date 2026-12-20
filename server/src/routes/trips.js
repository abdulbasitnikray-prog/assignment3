const router = require('express').Router();
const mongoose = require('mongoose');
const Trip = require('../models/Trip');
const Destination = require('../models/Destination');
const { requireAuth } = require('../middleware/auth');
const { validateTrip } = require('../lib/validate');
const summarise = require('../lib/plan');

router.use(requireAuth);

const view = (t, user) => {
  const o = t.toObject({ virtuals: false });
  return { id: o._id, traveller: o.traveller, email: o.email, startDate: o.startDate.toISOString().slice(0, 10), days: o.days, people: o.people,
    budget: o.budget, stops: o.stops, summary: summarise(o, o.stops), mine: String(o.owner) === user.id, createdAt: o.createdAt };
};

// Owner or admin only. 400 bad id, 404 missing, 403 someone else's trip
async function loadTrip(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid id.' });
    const trip = await Trip.findById(req.params.id);
    if (!trip) return res.status(404).json({ error: 'Trip not found.' });
    if (String(trip.owner) !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ error: 'You do not own this trip.' });
    req.trip = trip; next();
  } catch (err) { next(err); }
}
async function checkStops(clean, res) {
  const n = await Destination.countDocuments({ _id: { $in: clean.stops } });
  if (n !== clean.stops.length) { res.status(422).json({ error: 'Validation failed.', errors: { stops: 'One or more destinations do not exist.' } }); return false; }
  return true;
}

router.get('/', async (req, res, next) => {
  try {
    const all = req.user.role === 'admin' && req.query.all === '1';
    const trips = await Trip.find(all ? {} : { owner: req.user.id }).populate('stops').sort({ createdAt: -1 });
    res.json({ trips: trips.map(t => view(t, req.user)) });
  } catch (err) { next(err); }
});

router.post('/', async (req, res, next) => {
  try {
    const { e, clean } = validateTrip(req.body);
    if (Object.keys(e).length) return res.status(422).json({ error: 'Validation failed.', errors: e });
    if (!(await checkStops(clean, res))) return;
    const trip = await Trip.create({ ...clean, owner: req.user.id });
    res.status(201).json({ trip: view(await trip.populate('stops'), req.user) });
  } catch (err) { next(err); }
});

router.put('/:id', loadTrip, async (req, res, next) => {
  try {
    const { e, clean } = validateTrip(req.body);
    if (Object.keys(e).length) return res.status(422).json({ error: 'Validation failed.', errors: e });
    if (!(await checkStops(clean, res))) return;
    req.trip.set(clean);                                    // owner is never changed
    await req.trip.save();
    res.json({ trip: view(await req.trip.populate('stops'), req.user) });
  } catch (err) { next(err); }
});

router.delete('/:id', loadTrip, async (req, res, next) => {
  try { await req.trip.deleteOne(); res.json({ deleted: req.params.id }); } catch (err) { next(err); }
});
module.exports = router;
