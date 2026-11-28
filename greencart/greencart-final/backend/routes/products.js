// Product catalogue
//   GET /api/products?q=&category=&min=&max=&inStock=1&sort=newest|price-asc|price-desc|name
//   GET /api/products/:id     (with the farmer and reviews)
const router = require('express').Router();
const db = require('../config/db');
const { productOut, reviewOut } = require('./helpers');

router.get('/', async (req, res) => {
  const { q, category, min, max, inStock, sort } = req.query;
  const where = ['p.active = 1', 'u.active = 1'], args = [];
  if (q) { where.push('(p.name LIKE ? OR p.description LIKE ?)'); args.push(`%${q}%`, `%${q}%`); }
  if (category) { where.push('p.category = ?'); args.push(category); }
  if (min) { where.push('p.price >= ?'); args.push(Number(min)); }
  if (max) { where.push('p.price <= ?'); args.push(Number(max)); }
  if (inStock) where.push('p.stock > 0');
  const order = { 'price-asc': 'p.price ASC', 'price-desc': 'p.price DESC', name: 'p.name ASC' }[sort] || 'p.id DESC';
  const [rows] = await db.query(`SELECT p.* FROM products p JOIN users u ON u.id = p.farmer_id WHERE ${where.join(' AND ')} ORDER BY ${order}`, args);
  res.json(rows.map(productOut));
});

router.get('/:id', async (req, res) => {
  const [[p]] = await db.query('SELECT * FROM products WHERE id = ?', [req.params.id]);
  if (!p) return res.status(404).json({ error: 'Product not found.' });
  const [[farmer]] = await db.query(`SELECT u.id, u.name, u.phone, u.address, f.farm_name AS farm, f.origin, f.about
    FROM farmers f JOIN users u ON u.id = f.user_id WHERE f.user_id = ?`, [p.farmer_id]);
  const [reviews] = await db.query('SELECT r.*, u.name AS customer FROM reviews r JOIN users u ON u.id = r.customer_id WHERE r.product_id = ? ORDER BY r.id DESC', [p.id]);
  res.json({ ...productOut(p), farmer, reviews: reviews.map((r) => ({ ...reviewOut(r), customer: r.customer })) });
});

module.exports = router;
