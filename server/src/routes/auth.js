const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config');
const User = require('../models/User');
const { requireAuth } = require('../middleware/auth');
const { validateRegister } = require('../lib/validate');

const publicUser = u => ({ id: u.id, name: u.name, email: u.email, role: u.role });
const token = u => jwt.sign({ sub: u.id }, config.jwtSecret, { expiresIn: config.jwtExpires });

router.post('/register', async (req, res, next) => {
  try {
    const { e, clean } = validateRegister(req.body);
    if (Object.keys(e).length) return res.status(422).json({ error: 'Validation failed.', errors: e });
    if (await User.exists({ email: clean.email })) return res.status(409).json({ error: 'An account with this email already exists.' });
    // role is never taken from the request: everyone registers as a traveller
    const user = await User.create({ name: clean.name, email: clean.email, passwordHash: await bcrypt.hash(clean.password, config.bcryptCost) });
    res.status(201).json({ token: token(user), user: publicUser(user) });
  } catch (err) { next(err); }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== 'string' || typeof password !== 'string') return res.status(400).json({ error: 'Email and password must be text.' });
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');
    const ok = user && await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Invalid email or password.' });   // same message for both cases
    res.json({ token: token(user), user: publicUser(user) });
  } catch (err) { next(err); }
});

router.get('/me', requireAuth, (req, res) => res.json({ user: req.user }));
module.exports = router;
