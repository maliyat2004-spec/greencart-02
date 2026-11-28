// Registration, sign-in and passwords
const router = require('express').Router();
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const { sign, requireAuth } = require('../middleware/auth');
const { isPhone, ADMIN_CODE, USER_SQL, userOut } = require('./helpers');

const fail = (res, msg, code = 400) => res.status(code).json({ error: msg });

// POST /api/auth/login  { email, pw, role }
router.post('/login', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
  const u = rows[0];
  if (!u || !(await bcrypt.compare(String(req.body.pw || ''), u.password_hash))) return fail(res, 'Incorrect email or password.', 401);
  if (req.body.role && u.role !== req.body.role) return fail(res, `This is a ${u.role} account. Please use the ${u.role} sign-in page.`, 403);
  if (!u.active) return fail(res, 'This account has been deactivated. Please contact support.', 403);
  res.json({ token: sign(u), user: { id: u.id, role: u.role, name: u.name } });
});

// POST /api/auth/demo  { id }  (the demo buttons on the sign-in pages)
router.post('/demo', async (req, res) => {
  if (process.env.DEMO_LOGIN === 'false') return fail(res, 'Demo sign-in is turned off.', 403);
  const emails = ['admin@greencart.test', 'customer@greencart.test', 'farmer1@greencart.test'];
  const [rows] = await db.query('SELECT * FROM users WHERE id = ? AND email IN (?) AND active = 1', [Number(req.body.id), emails]);
  if (!rows[0]) return fail(res, 'Demo account not found.', 404);
  res.json({ token: sign(rows[0]), user: { id: rows[0].id, role: rows[0].role, name: rows[0].name } });
});

// POST /api/auth/register  { name, email, pw, phone, address, role, farm, origin, about, code }
router.post('/register', async (req, res) => {
  const d = Object.fromEntries(Object.entries(req.body || {}).map(([k, v]) => [k, String(v ?? '')]));
  const email = d.email.trim().toLowerCase(), name = d.name.trim(), farmer = d.role === 'farmer', admin = d.role === 'admin';
  if (name.length < 2) return fail(res, 'Please enter your full name.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return fail(res, 'Please enter a valid email address.');
  if (d.pw.length < 8) return fail(res, 'Password must be at least 8 characters long.');
  if (!isPhone(d.phone.trim())) return fail(res, 'Please enter a valid mobile number (01XXXXXXXXX).');
  if (d.address.trim().length < 10) return fail(res, 'Please enter your full address (house, road, area, city).');
  if (farmer && d.farm.trim().length < 2) return fail(res, 'Please enter your farm or supplier name.');
  if (farmer && d.origin.trim().length < 2) return fail(res, 'Please enter where your products come from (e.g. Bogura).');
  if (admin && d.code.toUpperCase().replace(/[^A-Z0-9]/g, '') !== ADMIN_CODE.replace(/[^A-Z0-9]/g, '')) return fail(res, `The admin registration code is not correct. Type ${ADMIN_CODE}`);
  const [taken] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
  if (taken.length) return fail(res, 'An account with this email already exists.', 409);

  const role = admin ? 'admin' : farmer ? 'farmer' : 'customer';
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [r] = await conn.query('INSERT INTO users (role, name, email, password_hash, phone, address) VALUES (?, ?, ?, ?, ?, ?)',
      [role, name, email, await bcrypt.hash(d.pw, 10), d.phone.trim(), d.address.trim()]);
    if (role === 'customer') await conn.query('INSERT INTO customers (user_id) VALUES (?)', [r.insertId]);
    if (role === 'farmer') await conn.query('INSERT INTO farmers (user_id, farm_name, origin, about) VALUES (?, ?, ?, ?)', [r.insertId, d.farm.trim(), d.origin.trim(), d.about.trim()]);
    await conn.commit();
    res.status(201).json({ token: sign({ id: r.insertId, role }), user: { id: r.insertId, role, name } });
  } catch (e) {
    await conn.rollback(); throw e;
  } finally { conn.release(); }
});

// GET /api/auth/me
router.get('/me', requireAuth(), async (req, res) => {
  const [rows] = await db.query(`${USER_SQL} WHERE u.id = ?`, [req.user.id]);
  res.json(userOut(rows[0]));
});

// POST /api/auth/password  { current, next }
router.post('/password', requireAuth(), async (req, res) => {
  const [rows] = await db.query('SELECT password_hash FROM users WHERE id = ?', [req.user.id]);
  if (!(await bcrypt.compare(String(req.body.current || ''), rows[0].password_hash))) return fail(res, 'Your current password is incorrect.');
  if (String(req.body.next || '').length < 8) return fail(res, 'New password must be at least 8 characters long.');
  await db.query('UPDATE users SET password_hash = ? WHERE id = ?', [await bcrypt.hash(String(req.body.next), 10), req.user.id]);
  res.json({ ok: true });
});

module.exports = router;
