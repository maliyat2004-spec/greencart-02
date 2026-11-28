// ---------------------------------------------------------------------------
// Green Cart server (Node.js + Express + MySQL)
// Serves the website and the API that reads and writes the database.
// ---------------------------------------------------------------------------
require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const db = require('./config/db');
const { optionalAuth } = require('./middleware/auth');

const app = express();
const ROOT = path.join(__dirname, '..');                     // greencart-final folder
const REACT = path.join(ROOT, 'frontend', 'dist');           // React build (npm run build in /frontend)

app.use(cors());
app.use(express.json({ limit: '5mb' }));                     // product photos are sent as data URLs
app.use('/api', optionalAuth);

// ---- API routes ----
app.get('/api/health', async (req, res) => {
  try { await db.query('SELECT 1'); res.json({ ok: true, database: 'connected' }); }
  catch (e) { res.status(503).json({ ok: false, error: 'Cannot reach MySQL: ' + e.message }); }
});
app.use('/api/auth', require('./routes/auth'));
app.use('/api/state', require('./routes/state'));
app.use('/api/sync', require('./routes/sync'));
app.use('/api/products', require('./routes/products'));
app.use('/api', require('./routes/orders'));
app.use('/api', require('./routes/dashboards'));
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found.' }));

// ---- website files ----
// Only these folders are public (never the backend folder or the .env file)
app.use('/css', express.static(path.join(ROOT, 'css')));
app.use('/js', express.static(path.join(ROOT, 'js')));
app.use('/img', express.static(path.join(ROOT, 'img')));
if (fs.existsSync(path.join(REACT, 'index.html'))) {
  app.use(express.static(REACT, { index: 'index.html' }));   // React version, once built
} else {
  app.get('/', (req, res) => res.sendFile(path.join(ROOT, 'index.html')));
}
app.get('/index.html', (req, res) => res.sendFile(path.join(ROOT, 'index.html')));

// Errors
app.use((err, req, res, next) => {
  console.error(err);
  const down = ['ECONNREFUSED', 'ER_ACCESS_DENIED_ERROR', 'ER_BAD_DB_ERROR'].includes(err.code);
  res.status(down ? 503 : 500).json({ error: down ? 'The database is not available right now.' : 'Something went wrong on the server. Please try again.' });
});

const PORT = Number(process.env.PORT) || 5000;
app.listen(PORT, () => console.log(`Green Cart is running at http://localhost:${PORT}`));
