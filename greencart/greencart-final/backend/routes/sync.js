// POST /api/sync : saves what changed on the website into MySQL.
// The page sends only the records (and fields) that changed since the last save:
//   { users: { list, gone }, products: { list, gone }, orders: { list, gone }, reviews: { list, gone }, cart: [...] }
// New records carry _new: true. Every change is checked against the signed-in account's role,
// so a customer cannot edit products, a farmer can only edit their own products, and so on.
const router = require('express').Router();
const fs = require('fs');
const path = require('path');
const { raw } = require('mysql2');
const db = require('../config/db');
const { requireAuth } = require('../middleware/auth');
const { isPhone, FEE, BAD } = require('./helpers');

const CATS = ['Vegetables', 'Fruits', 'Grains & Pulses', 'Dairy & Eggs', 'Others'];
const STATUSES = ['Pending', 'Confirmed', 'Preparing', 'Dispatched', 'Delivered', 'Cancelled'];
const PAYS = ['pending', 'paid', 'failed', 'refunded', 'cancelled'];
const UPLOADS = path.join(__dirname, '..', '..', 'img', 'uploads');

class Refuse extends Error { constructor(msg, code = 400) { super(msg); this.code = code; } }
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const str = (v, n) => String(v ?? '').trim().slice(0, n);

// Product photos uploaded from the farmer dashboard are saved as files in img/uploads
function savePhoto(id, dataUrl) {
  const m = /^data:image\/(jpeg|png|webp);base64,(.+)$/.exec(String(dataUrl));
  if (!m) return null;
  const buf = Buffer.from(m[2], 'base64');
  if (buf.length > 2 * 1024 * 1024) throw new Refuse('Photo is too large (2 MB maximum).');
  fs.mkdirSync(UPLOADS, { recursive: true });
  const file = `p${id}-${Date.now()}.${m[1] === 'jpeg' ? 'jpg' : m[1]}`;
  fs.writeFileSync(path.join(UPLOADS, file), buf);
  return `img/uploads/${file}`;
}

async function syncUsers(c, me, { list = [] }) {
  for (const u of list) {
    if (u._new) continue; // accounts are only created through /api/auth/register
    if (u.id === me.id) {
      const f = {};
      if (has(u, 'name')) { if (str(u.name, 120).length < 2) throw new Refuse('Please enter your full name.'); f.name = str(u.name, 120); }
      if (has(u, 'phone')) { if (!isPhone(str(u.phone, 20))) throw new Refuse('Please enter a valid mobile number (01XXXXXXXXX).'); f.phone = str(u.phone, 20); }
      if (has(u, 'address')) { if (str(u.address, 255).length < 10) throw new Refuse('Please enter your full address.'); f.address = str(u.address, 255); }
      if (Object.keys(f).length) await c.query('UPDATE users SET ? WHERE id = ?', [f, me.id]);
      if (me.role === 'farmer') {
        const g = {};
        if (has(u, 'farm')) g.farm_name = str(u.farm, 150);
        if (has(u, 'origin')) g.origin = str(u.origin, 100);
        if (has(u, 'about')) g.about = str(u.about, 2000);
        if (Object.keys(g).length) await c.query('UPDATE farmers SET ? WHERE user_id = ?', [g, me.id]);
      }
    }
    if (me.role === 'admin' && has(u, 'active') && u.id !== me.id) await c.query('UPDATE users SET active = ? WHERE id = ?', [u.active ? 1 : 0, u.id]);
  }
}

async function syncProducts(c, me, { list = [] }, photos, cancelling) {
  for (const p of list) {
    const f = {};
    if (has(p, 'name')) f.name = str(p.name, 150);
    if (has(p, 'category') && CATS.includes(p.category)) f.category = p.category;
    if (has(p, 'unit')) f.unit = str(p.unit, 40);
    if (has(p, 'price')) { if (!(Number(p.price) > 0)) throw new Refuse('Please enter a valid price in taka.'); f.price = Math.round(Number(p.price) * 100) / 100; }
    if (has(p, 'stock')) { if (!Number.isInteger(p.stock) || p.stock < 0) throw new Refuse('Stock quantity must be a whole number, 0 or more.'); f.stock = p.stock; }
    if (has(p, 'desc')) f.description = str(p.desc, 4000);
    if (has(p, 'active')) f.active = p.active ? 1 : 0;
    // When the admin cancels an order the page puts the stock back itself; the server does that too (below), so skip it here
    if (cancelling && me.role === 'admin' && !p._new) delete f.stock;

    if (p._new) {
      if (me.role !== 'farmer') throw new Refuse('Only farmer accounts can add products.', 403);
      if (!f.name || f.name.length < 2 || !f.unit || !f.price) throw new Refuse('Please fill in the product name, unit and price.');
      await c.query('INSERT INTO products SET ?', [{ id: p.id, farmer_id: me.id, img_key: str(p.img, 40), stock: 0, category: 'Others', ...f }]);
    } else {
      const [[row]] = await c.query('SELECT farmer_id FROM products WHERE id = ? FOR UPDATE', [p.id]);
      if (!row) continue;
      const owner = me.role === 'farmer' && row.farmer_id === me.id;
      if (!owner && me.role !== 'admin') continue; // customers' copies of stock are worked out by the server, not saved
      if (Object.keys(f).length) await c.query('UPDATE products SET ? WHERE id = ?', [f, p.id]);
    }
    if (has(p, 'photo') && String(p.photo).startsWith('data:')) {
      const url = savePhoto(p.id, p.photo);
      if (url) { await c.query('UPDATE products SET photo = ? WHERE id = ?', [url, p.id]); photos.push([p.id, url]); }
    }
  }
}

// Writes the payment record that goes with an order
async function savePayment(c, id, o) {
  const [[ord]] = await c.query('SELECT payment_method, total, payment_status FROM orders WHERE id = ?', [id]);
  const provider = ord.payment_method === 'card' ? o.brand : ord.payment_method === 'mobile' ? o.wallet : null;
  const f = { status: ord.payment_status };
  if (provider !== undefined) f.provider = provider || null;
  if (has(o, 'bank')) f.bank = str(o.bank, 80) || null;
  if (has(o, 'last4')) f.card_last4 = /^\d{4}$/.test(o.last4) ? o.last4 : null;
  if (has(o, 'wphone')) f.wallet_phone = str(o.wphone, 20) || null;
  if (has(o, 'ref')) f.transaction_ref = str(o.ref, 40) || null;
  if (has(o, 'pay')) f.paid_at = o.pay === 'paid' ? raw('NOW()') : null;
  await c.query('INSERT INTO payments SET ? ON DUPLICATE KEY UPDATE ?', [{ order_id: id, method: ord.payment_method, amount: ord.total, ...f }, f]);
}

async function syncOrders(c, me, { list = [] }) {
  for (const o of list) {
    if (o._new) {
      if (me.role !== 'customer') throw new Refuse('Only customer accounts can place orders.', 403);
      if (!['cod', 'card', 'mobile'].includes(o.method)) throw new Refuse('Please choose a payment method.');
      if (str(o.name, 120).length < 2 || !isPhone(str(o.phone, 20)) || str(o.address, 255).length < 10) throw new Refuse('Please check the delivery details.');
      if (!Array.isArray(o.items) || !o.items.length) throw new Refuse('Your cart is empty.');
      // Prices and stock come from the database, not from the browser
      let subtotal = 0; const items = [];
      for (const i of o.items) {
        const qty = Number(i.qty);
        const [[p]] = await c.query(`SELECT p.id, p.name, p.price, p.stock, p.active, u.active AS farmer_active FROM products p
          JOIN users u ON u.id = p.farmer_id WHERE p.id = ? FOR UPDATE`, [i.pid]);
        if (!p || !p.active || !p.farmer_active) throw new Refuse(`${p ? p.name : 'A product'} is no longer available. Please remove it from your cart.`, 409);
        if (!Number.isInteger(qty) || qty < 1) throw new Refuse('Please check the quantities in your cart.');
        if (p.stock < qty) throw new Refuse(p.stock === 0 ? `${p.name} is out of stock. Please remove it from your cart.` : `Only ${p.stock} of ${p.name} left in stock. Please reduce the quantity.`, 409);
        subtotal += Number(p.price) * qty; items.push([p.id, qty, Number(p.price)]);
      }
      await c.query('INSERT INTO orders SET ?', [{ id: o.id, customer_id: me.id, contact_name: str(o.name, 120), phone: str(o.phone, 20), address: str(o.address, 255),
        subtotal, delivery_fee: FEE, total: subtotal + FEE, payment_method: o.method, payment_status: 'pending', status: 'Pending',
        tracking: JSON.stringify({ trk: o.trk || null, otpTo: o.otpTo || null }) }]);
      for (const [pid, qty, price] of items) {
        await c.query('INSERT INTO order_items (order_id, product_id, qty, price) VALUES (?, ?, ?, ?)', [o.id, pid, qty, price]);
        await c.query('UPDATE products SET stock = stock - ? WHERE id = ?', [qty, pid]);
      }
      await c.query('DELETE FROM cart_items WHERE customer_id = ?', [me.id]);
      await savePayment(c, o.id, o);
      // fall through: a payment or status made before this first save is applied below
    }

    const [[row]] = await c.query('SELECT * FROM orders WHERE id = ? FOR UPDATE', [o.id]);
    if (!row) continue;
    if (me.role === 'farmer') { await farmerDelivers(c, me, o, row); continue; }
    const mine = me.role === 'customer' && row.customer_id === me.id;
    if (!mine && me.role !== 'admin') continue;
    const f = {};
    // A delivered order stays delivered for the customer (the tracking replay on the page is only a demo)
    if (me.role === 'customer' && row.status === 'Delivered') { delete o.status; delete o.trk; delete o.pay; }
    if (has(o, 'status') && STATUSES.includes(o.status) && row.status !== 'Cancelled') {
      f.status = o.status;
      if (o.status === 'Cancelled') { // put the items back in stock
        const [items] = await c.query('SELECT product_id, qty FROM order_items WHERE order_id = ?', [o.id]);
        for (const i of items) await c.query('UPDATE products SET stock = stock + ? WHERE id = ?', [i.qty, i.product_id]);
      }
    }
    if (has(o, 'pay') && PAYS.includes(o.pay)) f.payment_status = o.pay;
    if (has(o, 'trk') || has(o, 'otpTo')) {
      const t = typeof row.tracking === 'string' ? JSON.parse(row.tracking || '{}') : row.tracking || {};
      if (has(o, 'trk')) t.trk = o.trk ?? null;
      if (has(o, 'otpTo')) t.otpTo = o.otpTo ?? null;
      f.tracking = JSON.stringify(t);
    }
    if (Object.keys(f).length) await c.query('UPDATE orders SET ? WHERE id = ?', [f, o.id]);
    if (['pay', 'brand', 'wallet', 'bank', 'last4', 'wphone', 'ref'].some((k) => has(o, k))) await savePayment(c, o.id, o);
  }
}

// A farmer marks their items in an order as delivered. When every farmer in the order has,
// the order becomes Delivered (and a Cash on Delivery order is marked paid).
async function farmerDelivers(c, me, o, row) {
  if (!has(o, 'fdel')) return;
  const [farmers] = await c.query('SELECT DISTINCT p.farmer_id FROM order_items oi JOIN products p ON p.id = oi.product_id WHERE oi.order_id = ?', [row.id]);
  const ids = farmers.map((x) => x.farmer_id);
  if (!ids.includes(me.id)) return; // not this farmer's order
  if (row.status === 'Cancelled') throw new Refuse('This order was cancelled.');
  if (row.payment_method !== 'cod' && row.payment_status !== 'paid') throw new Refuse('This order has not been paid yet, so it cannot be delivered.');
  const t = typeof row.tracking === 'string' ? JSON.parse(row.tracking || '{}') : row.tracking || {};
  t.fdel = { ...(t.fdel || {}), [me.id]: new Date().toISOString() };
  const f = {};
  if (ids.every((id) => t.fdel[id])) {
    f.status = 'Delivered';
    if (t.trk) t.trk = { ...t.trk, stage: 7, t: 0 }; // last step of the delivery journey
    if (row.payment_method === 'cod') {
      f.payment_status = 'paid';
      await c.query("UPDATE payments SET status = 'paid', paid_at = NOW() WHERE order_id = ?", [row.id]);
    }
  }
  f.tracking = JSON.stringify(t);
  await c.query('UPDATE orders SET ? WHERE id = ?', [f, row.id]);
}

async function syncReviews(c, me, { list = [], gone = [] }) {
  for (const r of list) {
    const comment = has(r, 'comment') ? str(r.comment, 2000) : undefined;
    if (comment && (BAD.some((w) => comment.toLowerCase().includes(w)) || /<[^>]+>/.test(comment))) throw new Refuse('Your comment contains words or links that are not allowed. Please edit it and try again.');
    const rating = has(r, 'rating') ? Number(r.rating) : undefined;
    if (rating !== undefined && !(Number.isInteger(rating) && rating >= 1 && rating <= 5)) throw new Refuse('Please choose a rating from 1 to 5.');
    if (r._new) {
      if (me.role !== 'customer') continue;
      await c.query('INSERT INTO reviews SET ?', [{ id: r.id, product_id: r.pid, customer_id: me.id, rating, comment: comment || '' }]);
    } else {
      const f = {};
      if (rating !== undefined) f.rating = rating;
      if (comment !== undefined) f.comment = comment;
      if (has(r, 'edited')) f.edited = r.edited ? 1 : 0;
      if (has(r, 'editedAt')) f.edited_at = new Date();
      if (has(r, 'history') && Array.isArray(r.history)) { // earlier versions stay visible under the new review
        f.history = JSON.stringify(r.history.slice(-20).map((h) => ({
          rating: Math.min(5, Math.max(1, Math.round(Number(h.rating)) || 1)), comment: str(h.comment, 2000), date: new Date(h.date || Date.now()).toISOString() })));
      }
      if (Object.keys(f).length) await c.query('UPDATE reviews SET ? WHERE id = ? AND customer_id = ?', [f, r.id, me.id]);
    }
  }
  for (const id of gone) {
    if (me.role === 'admin') await c.query('DELETE FROM reviews WHERE id = ?', [id]);
    else await c.query('DELETE FROM reviews WHERE id = ? AND customer_id = ?', [id, me.id]);
  }
}

async function syncCart(c, me, cart) {
  if (me.role !== 'customer' || !Array.isArray(cart)) return;
  await c.query('DELETE FROM cart_items WHERE customer_id = ?', [me.id]);
  for (const i of cart) {
    const qty = Number(i.qty);
    if (!Number.isInteger(qty) || qty < 1) continue;
    await c.query('INSERT IGNORE INTO cart_items (customer_id, product_id, qty) SELECT ?, id, ? FROM products WHERE id = ?', [me.id, qty, i.pid]);
  }
}

router.post('/', requireAuth(), async (req, res) => {
  const b = req.body || {}, me = req.user, photos = [];
  const c = await db.getConnection();
  try {
    await c.beginTransaction();
    if (b.users) await syncUsers(c, me, b.users);
    if (b.products) await syncProducts(c, me, b.products, photos, ((b.orders && b.orders.list) || []).some((o) => o.status === 'Cancelled'));
    if (b.orders) await syncOrders(c, me, b.orders);
    if (b.reviews) await syncReviews(c, me, b.reviews);
    if (has(b, 'cart')) await syncCart(c, me, b.cart);
    await c.commit();
    res.json({ ok: true, photos });
  } catch (e) {
    await c.rollback();
    if (e instanceof Refuse) return res.status(e.code).json({ error: e.message });
    if (e.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Someone else saved at the same moment. Your page has been refreshed, please try again.' });
    throw e;
  } finally { c.release(); }
});

module.exports = router;
