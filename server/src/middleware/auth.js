const jwt = require('jsonwebtoken');
const config = require('../config');
const User = require('../models/User');

async function requireAuth(req, res, next) {
  const m = /^Bearer (.+)$/.exec(req.headers.authorization || '');
  if (!m) return res.status(401).json({ error: 'Authentication required.' });
  try {
    const { sub } = jwt.verify(m[1], config.jwtSecret);
    const user = await User.findById(sub);                 // role always read from the database, never from the token
    if (!user) return res.status(401).json({ error: 'Account no longer exists.' });
    req.user = { id: user.id, name: user.name, email: user.email, role: user.role };
    next();
  } catch { res.status(401).json({ error: 'Invalid or expired token.' }); }
}
const requireRole = role => (req, res, next) =>
  req.user.role === role ? next() : res.status(403).json({ error: 'You do not have permission to do this.' });
module.exports = { requireAuth, requireRole };
