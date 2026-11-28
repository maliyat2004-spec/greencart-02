// Orders and payments
//   GET /api/orders          customer: own orders · farmer: orders with their products · admin: all
//   GET /api/orders/:id
//   GET /api/payments        admin: every payment (Cash on Delivery, bKash, Bangladeshi cards)
const router = require('express').Router();
const db = require('../config/db');
const { requireAuth } = require('../middleware/auth');
const { loadOrders } = require('./helpers');

function scope(me) {
  if (me.role === 'admin') return ['', []];
  if (me.role === 'customer') return ['WHERE o.customer_id = ?', [me.id]];
  return ['WHERE o.id IN (SELECT oi.order_id FROM order_items oi JOIN products pr ON pr.id = oi.product_id WHERE pr.farmer_id = ?)', [me.id]];
}

router.get('/orders', requireAuth(), async (req, res) => {
  const [w, a] = scope(req.user);
  res.json(await loadOrders(w, a));
});

router.get('/orders/:id', requireAuth(), async (req, res) => {
  const [w, a] = scope(req.user);
  const list = await loadOrders(w ? `${w} AND o.id = ?` : 'WHERE o.id = ?', [...a, Number(req.params.id)]);
  if (!list[0]) return res.status(404).json({ error: 'Order not found.' });
  res.json(list[0]);
});

router.get('/payments', requireAuth('admin'), async (req, res) => {
  const [rows] = await db.query(`SELECT p.*, o.contact_name, o.status AS order_status FROM payments p JOIN orders o ON o.id = p.order_id ORDER BY p.id DESC`);
  res.json(rows);
});

module.exports = router;
