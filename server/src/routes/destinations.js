const router = require('express').Router();
const mongoose = require('mongoose');
const Destination = require('../models/Destination');
const Trip = require('../models/Trip');
const { requireAuth, requireRole } = require('../middleware/auth');
const { validateDestination, escapeRegex, int } = require('../lib/validate');

const bad = (res, e) => res.status(422).json({ error: 'Validation failed.', errors: e });

// Public: list with search / region / max cost / open-in-month filters
router.get('/', async (req, res, next) => {
  try {
    const f = {};
    if (typeof req.query.q === 'string' && req.query.q.trim()) f.name = new RegExp(escapeRegex(req.query.q.trim()), 'i');
    if (typeof req.query.region === 'string' && req.query.region !== 'all') f.region = req.query.region;
    const max = int(req.query.maxCost, 0, 1000000); if (max !== null) f.costPerDay = { $lte: max };
    const month = int(req.query.month, 1, 12); if (month !== null) f.months = month;
    res.json({ destinations: await Destination.find(f).sort({ name: 1 }) });
  } catch (err) { next(err); }
});

// Admin only: create, update, delete
router.post('/', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const { e, clean } = validateDestination(req.body);
    if (Object.keys(e).length) return bad(res, e);
    if (await Destination.exists({ name: clean.name })) return res.status(409).json({ error: 'A destination with this name already exists.' });
    res.status(201).json({ destination: await Destination.create(clean) });
  } catch (err) { next(err); }
});
router.put('/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid id.' });
    const { e, clean } = validateDestination(req.body);
    if (Object.keys(e).length) return bad(res, e);
    const d = await Destination.findByIdAndUpdate(req.params.id, clean, { new: true, runValidators: true });
    d ? res.json({ destination: d }) : res.status(404).json({ error: 'Destination not found.' });
  } catch (err) { next(err); }
});
router.delete('/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid id.' });
    if (await Trip.exists({ stops: req.params.id })) return res.status(409).json({ error: 'This destination is used in saved trips and cannot be deleted.' });
    const d = await Destination.findByIdAndDelete(req.params.id);
    d ? res.json({ deleted: req.params.id }) : res.status(404).json({ error: 'Destination not found.' });
  } catch (err) { next(err); }
});
module.exports = router;
