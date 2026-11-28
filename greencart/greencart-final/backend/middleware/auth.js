// Login tokens (JWT) and role checks
const jwt = require('jsonwebtoken');
const db = require('../config/db');

const SECRET = process.env.JWT_SECRET || 'greencart-dev-secret';

const sign = (user) => jwt.sign({ id: user.id, role: user.role }, SECRET, { expiresIn: '7d' });

// Reads the token if there is one; req.user is the signed-in account or null
async function optionalAuth(req, res, next) {
  req.user = null;
  const h = req.headers.authorization || '';
  if (h.startsWith('Bearer ')) {
    try {
      const { id } = jwt.verify(h.slice(7), SECRET);
      const [rows] = await db.query('SELECT id, role, name, email, active FROM users WHERE id = ?', [id]);
      if (rows[0] && rows[0].active) req.user = rows[0];
    } catch (e) { /* expired or bad token: treated as signed out */ }
  }
  next();
}

const requireAuth = (...roles) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: 'Please sign in first.' });
  if (roles.length && !roles.includes(req.user.role)) return res.status(403).json({ error: 'You do not have access to this.' });
  next();
};

module.exports = { sign, optionalAuth, requireAuth };
