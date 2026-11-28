// Turns database rows into the objects the website uses
const db = require('../config/db');

const isPhone = (v) => /^(\+?88)?01[3-9]\d{8}$/.test(String(v || ''));
const ADMIN_CODE = 'GREENCART-ADMIN';
const FEE = 60;
const BAD = ['fuck', 'shit', 'bitch', 'bastard', 'asshole', 'idiot', 'http://', 'https://', 'www.'];

const USER_SQL = `SELECT u.id, u.role, u.name, u.email, u.phone, u.address, u.active, u.created_at,
  f.farm_name, f.origin, f.about FROM users u LEFT JOIN farmers f ON f.user_id = u.id`;

function userOut(r) {
  const u = { id: r.id, name: r.name, email: r.email, role: r.role, phone: r.phone, address: r.address, active: !!r.active, created: r.created_at };
  if (r.role === 'farmer') Object.assign(u, { farm: r.farm_name, origin: r.origin, about: r.about || '' });
  return u;
}

function productOut(r) {
  const p = { id: r.id, farmerId: r.farmer_id, name: r.name, category: r.category, unit: r.unit, price: Number(r.price), stock: r.stock,
    img: r.img_key, desc: r.description || '', active: !!r.active };
  if (r.photo) p.photo = r.photo;
  return p;
}

function reviewOut(r) {
  const v = { id: r.id, userId: r.customer_id, pid: r.product_id, rating: r.rating, comment: r.comment || '', date: r.created_at };
  if (r.edited) v.edited = true;
  if (r.edited_at) v.editedAt = r.edited_at;
  const h = typeof r.history === 'string' ? JSON.parse(r.history || 'null') : r.history;
  if (Array.isArray(h) && h.length) v.history = h;
  return v;
}

// Orders with their items and payment details
async function loadOrders(where = '', params = []) {
  const [orders] = await db.query(`SELECT o.*, p.provider, p.bank, p.card_last4, p.wallet_phone, p.transaction_ref
    FROM orders o LEFT JOIN payments p ON p.order_id = o.id ${where} ORDER BY o.id`, params);
  if (!orders.length) return [];
  const [items] = await db.query('SELECT order_id, product_id, qty, price FROM order_items WHERE order_id IN (?) ORDER BY id', [orders.map((o) => o.id)]);
  return orders.map((r) => {
    const t = typeof r.tracking === 'string' ? JSON.parse(r.tracking) : r.tracking || {};
    const o = { id: r.id, userId: r.customer_id, name: r.contact_name, phone: r.phone, address: r.address, date: r.created_at,
      items: items.filter((i) => i.order_id === r.id).map((i) => ({ pid: i.product_id, qty: i.qty, price: Number(i.price) })),
      subtotal: Number(r.subtotal), fee: Number(r.delivery_fee), total: Number(r.total), method: r.payment_method,
      brand: r.payment_method === 'card' ? r.provider || '' : '', wallet: r.payment_method === 'mobile' ? r.provider || '' : '',
      pay: r.payment_status, status: r.status, ref: r.transaction_ref || '' };
    if (r.card_last4) o.last4 = r.card_last4;
    if (r.bank) o.bank = r.bank;
    if (r.wallet_phone) o.wphone = r.wallet_phone;
    if (t.trk) o.trk = t.trk;
    if (t.otpTo) o.otpTo = t.otpTo;
    if (t.fdel) o.fdel = t.fdel; // when each farmer delivered their items
    return o;
  });
}

module.exports = { isPhone, ADMIN_CODE, FEE, BAD, USER_SQL, userOut, productOut, reviewOut, loadOrders };
