// NEW FEATURE (beyond Assignment 2): dashboard summary built with a MongoDB aggregation pipeline
const router = require('express').Router();
const mongoose = require('mongoose');
const Trip = require('../models/Trip');
const { requireAuth } = require('../middleware/auth');

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const admin = req.user.role === 'admin';
    const match = admin ? {} : { owner: new mongoose.Types.ObjectId(req.user.id) };
    const [totals] = await Trip.aggregate([{ $match: match }, { $group: { _id: null, trips: { $sum: 1 }, totalBudget: { $sum: '$budget' }, avgDays: { $avg: '$days' }, travellers: { $sum: '$people' } } }]);
    const popular = await Trip.aggregate([
      { $match: match }, { $unwind: '$stops' }, { $group: { _id: '$stops', count: { $sum: 1 } } },
      { $sort: { count: -1 } }, { $limit: 5 },
      { $lookup: { from: 'destinations', localField: '_id', foreignField: '_id', as: 'd' } }, { $unwind: '$d' },
      { $project: { _id: 0, name: '$d.name', region: '$d.region', count: 1 } }]);
    res.json({ scope: admin ? 'all' : 'mine', trips: totals?.trips || 0, totalBudget: totals?.totalBudget || 0,
      avgDays: totals ? Math.round(totals.avgDays * 10) / 10 : 0, travellers: totals?.travellers || 0, popular });
  } catch (err) { next(err); }
});
module.exports = router;
