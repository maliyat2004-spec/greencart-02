# Green Cart

Online farmers' market for Bangladesh.

- **Frontend:** React.js (Vite), in the `frontend` folder
- **Backend:** Node.js + Express, in the `backend` folder
- **Database:** MySQL, in the `database` folder
- **Payments:** Cash on Delivery, bKash, and Bangladeshi debit or credit cards (Visa, Mastercard, American Express, DBBL Nexus, UnionPay, Q-Cash)

```
greencart-final/
├── index.html            the website (open it directly to use it without a server)
├── css/style.css         all styles
├── js/app.js             all pages and actions, plus saving to MySQL through the API
├── js/photos.js          list of product photos
├── img/                  product photos (img/uploads gets farmers' uploaded photos)
├── frontend/             React version of the site (same look, same files above)
├── backend/              Express server and API
└── database/greencart.sql   MySQL tables and starting data
```

## 1. Set up the database (MySQL 8)

Install MySQL (MySQL Installer for Windows or XAMPP), then do **one** of these:

- In **MySQL Workbench**, open `database/greencart.sql` and run it (⚡).
- Or use the command line: `mysql -u root -p < database/greencart.sql`
- Or, after step 2, run `npm run db:setup` in the `backend` folder.

This creates the `greencart` database with these tables: `users`, `customers`, `farmers`, `products`, `cart_items`, `orders`, `order_items`, `payments` and `reviews`. It also adds the same accounts and products that the website has.

## 2. Start the backend

```
cd backend
copy .env.example .env      (Mac/Linux: cp .env.example .env)
```
In `.env`, set `DB_PASSWORD` to your MySQL root password and change `JWT_SECRET` to any long random text. Then run:
```
npm install
npm start
```
Open **http://localhost:5000**. The site now loads its data from MySQL and saves every change there: accounts, products, carts, orders, payments and reviews.

## 3. React frontend

The `frontend/dist` folder already contains a built copy, and the server shows it at http://localhost:5000.
To work on the React code, keep the backend running and run:
```
cd frontend
npm install
npm run dev          → http://localhost:5173
npm run build        → rebuilds frontend/dist
```

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Admin | admin@greencart.test | Admin@123 |
| Customer | customer@greencart.test | Customer@123 |
| Farmer | farmer1@greencart.test … farmer50@greencart.test | Farmer@123 |

Admin registration code: `GREENCART-ADMIN`. The payment pages accept the demo OTP `123456`.

## API

| Method | Route | Who |
|---|---|---|
| POST | /api/auth/register, /api/auth/login, /api/auth/password | everyone / signed in |
| GET | /api/auth/me | signed in |
| GET | /api/products, /api/products/:id | everyone |
| GET | /api/state | everything the pages need (depends on who is signed in) |
| POST | /api/sync | saves changes: profile, products, cart, orders, payments, reviews |
| GET | /api/orders, /api/orders/:id | customer (own), farmer (with their products), admin (all) |
| GET | /api/payments | admin |
| GET | /api/farmer/dashboard | farmer |
| GET | /api/admin/dashboard | admin |

Passwords are stored as bcrypt hashes. Sign-in uses JWT tokens. Prices and stock are always checked on the server when an order is placed. The server never stores card numbers, OTPs or PINs; it keeps only the last 4 digits of a card and the bank name.

## Going live with real payments

bKash and card payments currently run the full payment flow with a demo OTP. Money only moves once you connect real merchant accounts:
- **bKash:** bKash Tokenized Checkout API (needs a bKash merchant account).
- **Cards:** a Bangladeshi payment gateway such as SSLCommerz (needs a merchant account).

Those calls go in `backend/routes/sync.js`, where an order's payment is marked as paid. Before launch, also set `DEMO_LOGIN=false` in `.env`.
