// GET /api/state : everything the website needs to draw its pages, in one request.
// What you get depends on who is signed in:
//   guest     -> products, farmers, reviews
//   customer  -> + own orders and cart
//   farmer    -> + orders that include the farmer's products
//   admin     -> + every account and every order
const router = require('express').Router();
const db = require('../config/db');
const { USER_SQL, userOut, productOut, reviewOut, loadOrders } = require('./helpers');

router.get('/', async (req, res) => {
  const me = req.user;
  const [users] = await db.query(`${USER_SQL} ORDER BY u.id`);
  const [products] = await db.query('SELECT * FROM products ORDER BY id');
  const [reviews] = await db.query('SELECT * FROM reviews ORDER BY id');

  let orders = [];
  if (me && me.role === 'admin') orders = await loadOrders();
  else if (me && me.role === 'customer') orders = await loadOrders('WHERE o.customer_id = ?', [me.id]);
  else if (me && me.role === 'farmer') orders = await loadOrders('WHERE o.id IN (SELECT oi.order_id FROM order_items oi JOIN products pr ON pr.id = oi.product_id WHERE pr.farmer_id = ?)', [me.id]);

  // Other people's private details are only sent to the admin.
  // Farmers' phone and address stay public: customers see them on orders and product pages.
  const out = users.map(userOut).map((u) => {
    if ((me && (me.role === 'admin' || me.id === u.id)) || u.role === 'farmer') return u;
    const buyer = orders.find((o) => o.userId === u.id);
    return { ...u, email: '', phone: buyer ? u.phone : '', address: buyer ? u.address : '' };
  });

  let cart = [];
  if (me && me.role === 'customer') {
    const [rows] = await db.query('SELECT product_id AS pid, qty FROM cart_items WHERE customer_id = ? ORDER BY added_at', [me.id]);
    cart = rows;
  }
  const max = async (sql) => (await db.query(sql))[0][0].m || 0;
  res.json({
    me: me ? { id: me.id, role: me.role } : null,
    users: out, products: products.map(productOut), orders, reviews: reviews.map(reviewOut), cart,
    nextId: {
      user: (await max('SELECT MAX(id) m FROM users')) + 1,
      product: (await max('SELECT MAX(id) m FROM products')) + 1,
      order: Math.max(1001, (await max('SELECT MAX(id) m FROM orders')) + 1),
      review: (await max('SELECT MAX(id) m FROM reviews')) + 1,
    },
  });
});

module.exports = router;
