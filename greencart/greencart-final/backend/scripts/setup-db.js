// Creates the greencart database and fills it with the starting data:
//   npm run db:setup
// (Same as running database/greencart.sql in MySQL Workbench or the mysql command line.)
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

(async () => {
  const sql = fs.readFileSync(path.join(__dirname, '..', '..', 'database', 'greencart.sql'), 'utf8');
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost', port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root', password: process.env.DB_PASSWORD || '', multipleStatements: true,
  });
  await conn.query(sql);
  await conn.end();
  console.log('Database "greencart" is ready.');
})().catch((e) => { console.error('Could not set up the database:', e.message); process.exit(1); });
