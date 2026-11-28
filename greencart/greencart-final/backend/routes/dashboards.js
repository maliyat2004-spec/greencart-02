// Dashboard figures
//   GET /api/farmer/dashboard   (farmer)
//   GET /api/admin/dashboard    (admin)
const router = require('express').Router();
const db = require('../config/db');
const { requireAuth } = require('../middleware/auth');

router.get('/farmer/dashboard', requireAuth('farmer'), async (req, res) => {
  const id = req.user.id;
  const [[p]] = await db.query(`SELECT COUNT(*) products, SUM(active) active, SUM(stock = 0) out_of_stock, SUM(stock BETWEEN 1 AND 5) low_stock
    FROM products WHERE farmer_id = ?`, [id]);
  const [[s]] = await db.query(`SELECT COUNT(DISTINCT oi.order_id) orders, COALESCE(SUM(oi.qty * oi.price), 0) sales
    FROM order_items oi JOIN products pr ON pr.id = oi.product_id JOIN orders o ON o.id = oi.order_id
    WHERE pr.farmer_id = ? AND o.status <> 'Cancelled'`, [id]);
  const [[r]] = await db.query(`SELECT COUNT(*) reviews, ROUND(AVG(r.rating), 1) rating FROM reviews r JOIN products pr ON pr.id = r.product_id WHERE pr.farmer_id = ?`, [id]);
  res.json({ ...p, ...s, ...r });
});

router.get('/admin/dashboard', requireAuth('admin'), async (req, res) => {
  const [[u]] = await db.query(`SELECT COUNT(*) users, SUM(role = 'customer') customers, SUM(role = 'farmer') farmers FROM users`);
  const [[o]] = await db.query(`SELECT COUNT(*) orders, SUM(status = 'Pending') pending FROM orders`);
  const [[pay]] = await db.query(`SELECT COALESCE(SUM(amount), 0) received FROM payments WHERE status = 'paid'`);
  const [byMethod] = await db.query(`SELECT method, COUNT(*) count, COALESCE(SUM(CASE WHEN status = 'paid' THEN amount END), 0) paid FROM payments GROUP BY method`);
  const [[p]] = await db.query('SELECT COUNT(*) products FROM products WHERE active = 1');
  res.json({ ...u, ...o, ...p, ...pay, byMethod });
});

module.exports = router;
