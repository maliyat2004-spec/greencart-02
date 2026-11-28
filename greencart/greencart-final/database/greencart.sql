-- ---------------------------------------------------------------------------
-- Green Cart database (MySQL 8)
-- Tables: users, customers, farmers, products, cart_items, orders,
--         order_items, payments, reviews
-- Run:  mysql -u root -p < greencart.sql      (or: npm run db:setup in /backend)
-- ---------------------------------------------------------------------------
DROP DATABASE IF EXISTS greencart;
CREATE DATABASE greencart CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE greencart;

-- Every account (customer, farmer or admin) signs in through this table
CREATE TABLE users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  role          ENUM('customer','farmer','admin') NOT NULL,
  name          VARCHAR(120) NOT NULL,
  email         VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  phone         VARCHAR(20)  NOT NULL,
  address       VARCHAR(255) NOT NULL,
  active        TINYINT(1)   NOT NULL DEFAULT 1,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Customer accounts (one row per customer user)
CREATE TABLE customers (
  user_id    INT PRIMARY KEY,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_customer_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Farmer / supplier details (one row per farmer user)
CREATE TABLE farmers (
  user_id    INT PRIMARY KEY,
  farm_name  VARCHAR(150) NOT NULL,
  origin     VARCHAR(100) NOT NULL,
  about      TEXT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_farmer_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE products (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  farmer_id   INT NOT NULL,
  name        VARCHAR(150) NOT NULL,
  category    ENUM('Vegetables','Fruits','Grains & Pulses','Dairy & Eggs','Others') NOT NULL,
  unit        VARCHAR(40)  NOT NULL,
  price       DECIMAL(10,2) NOT NULL CHECK (price > 0),
  stock       INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
  img_key     VARCHAR(40)  NOT NULL DEFAULT '',   -- built-in photo / illustration (img/<key>.jpg)
  photo       VARCHAR(255) NULL,                  -- uploaded photo (img/uploads/...)
  description TEXT,
  active      TINYINT(1) NOT NULL DEFAULT 1,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_product_farmer FOREIGN KEY (farmer_id) REFERENCES farmers(user_id),
  INDEX idx_product_category (category)
) ENGINE=InnoDB;

-- Shopping cart of each signed-in customer
CREATE TABLE cart_items (
  customer_id INT NOT NULL,
  product_id  INT NOT NULL,
  qty         INT NOT NULL CHECK (qty > 0),
  added_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (customer_id, product_id),
  CONSTRAINT fk_cart_customer FOREIGN KEY (customer_id) REFERENCES customers(user_id) ON DELETE CASCADE,
  CONSTRAINT fk_cart_product  FOREIGN KEY (product_id)  REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE orders (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  customer_id    INT NOT NULL,
  contact_name   VARCHAR(120) NOT NULL,
  phone          VARCHAR(20)  NOT NULL,
  address        VARCHAR(255) NOT NULL,
  subtotal       DECIMAL(10,2) NOT NULL,
  delivery_fee   DECIMAL(10,2) NOT NULL DEFAULT 60,
  total          DECIMAL(10,2) NOT NULL,
  payment_method ENUM('cod','card','mobile') NOT NULL,   -- Cash on Delivery, Bangladeshi card, bKash
  payment_status ENUM('pending','paid','failed','refunded','cancelled') NOT NULL DEFAULT 'pending',
  status         ENUM('Pending','Confirmed','Preparing','Dispatched','Delivered','Cancelled') NOT NULL DEFAULT 'Pending',
  tracking       JSON NULL,                               -- delivery journey (stage, rider, delivery code, which farmers have delivered)
  created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_order_customer FOREIGN KEY (customer_id) REFERENCES customers(user_id),
  INDEX idx_order_status (status)
) ENGINE=InnoDB AUTO_INCREMENT=1001;

CREATE TABLE order_items (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  order_id   INT NOT NULL,
  product_id INT NOT NULL,
  qty        INT NOT NULL CHECK (qty > 0),
  price      DECIMAL(10,2) NOT NULL,                      -- price at the time of the order
  CONSTRAINT fk_item_order   FOREIGN KEY (order_id)   REFERENCES orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_item_product FOREIGN KEY (product_id) REFERENCES products(id)
) ENGINE=InnoDB;

-- One payment record per order. Full card numbers, OTPs and PINs are never stored.
CREATE TABLE payments (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  order_id     INT NOT NULL UNIQUE,
  method       ENUM('cod','card','mobile') NOT NULL,
  provider     VARCHAR(40)  NULL,     -- bkash / visa / mastercard / amex / nexus / unionpay / qcash
  bank         VARCHAR(80)  NULL,     -- issuing Bangladeshi bank (cards)
  card_last4   CHAR(4)      NULL,
  wallet_phone VARCHAR(20)  NULL,     -- bKash account number
  amount       DECIMAL(10,2) NOT NULL,
  status       ENUM('pending','paid','failed','refunded','cancelled') NOT NULL DEFAULT 'pending',
  transaction_ref VARCHAR(40) NULL,   -- bKash TrxID / gateway reference
  paid_at      DATETIME NULL,
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_payment_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE reviews (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  product_id  INT NOT NULL,
  customer_id INT NOT NULL,
  rating      TINYINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment     TEXT,
  edited      TINYINT(1) NOT NULL DEFAULT 0,
  edited_at   DATETIME NULL,
  history     JSON NULL,                          -- earlier versions of an edited review
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_review_product  FOREIGN KEY (product_id)  REFERENCES products(id) ON DELETE CASCADE,
  CONSTRAINT fk_review_customer FOREIGN KEY (customer_id) REFERENCES customers(user_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------------
-- Starting data (same accounts and products as the website)
-- Passwords: Admin@123, Customer@123, Farmer@123 (stored as bcrypt hashes)
-- ---------------------------------------------------------------------------
INSERT INTO users (id, role, name, email, password_hash, phone, address, active, created_at) VALUES
(1, 'admin', 'Green Cart Admin', 'admin@greencart.test', '$2a$10$Lkazu/fOiTF6pZCWFqyq/uzpMTHCPoiGd476cmsXxbnMIKfMu25t.', '01700000000', 'Green Cart Office, Dhaka', 1, NOW() - INTERVAL 90 DAY),
(2, 'customer', 'Nusrat Jahan', 'customer@greencart.test', '$2a$10$/Vn8xCYQLgPJH1Uzm5BMo.JZELN2fl2MzRr1QNkn1plHiAp6a4uu2', '01811000001', 'House 12, Road 5, Dhanmondi, Dhaka 1205', 1, NOW() - INTERVAL 40 DAY),
(3, 'farmer', 'Rahim Uddin', 'farmer1@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000001', 'Shibganj Upazila, Bogura', 1, NOW() - INTERVAL 80 DAY),
(4, 'farmer', 'Fatema Begum', 'farmer2@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000002', 'Bagha Upazila, Rajshahi', 1, NOW() - INTERVAL 75 DAY),
(5, 'farmer', 'Jashim Chowdhury', 'farmer3@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000003', 'Sunamganj Road, Sylhet', 1, NOW() - INTERVAL 70 DAY),
(6, 'farmer', 'Abdul Karim', 'farmer4@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000004', 'Barobazar, Jhenaidah Road, Jashore', 1, NOW() - INTERVAL 60 DAY),
(7, 'farmer', 'Ching Mong Marma', 'farmer5@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000005', 'Ruma Road, Bandarban Hill District', 1, NOW() - INTERVAL 55 DAY),
(8, 'farmer', 'Mizanur Rahman', 'farmer6@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000006', 'Burichang Upazila, Cumilla', 1, NOW() - INTERVAL 54 DAY),
(9, 'farmer', 'Shahida Akter', 'farmer7@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000007', 'Belabo Upazila, Narsingdi', 1, NOW() - INTERVAL 53 DAY),
(10, 'farmer', 'Harun Or Rashid', 'farmer8@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000008', 'Singair Upazila, Manikganj', 1, NOW() - INTERVAL 52 DAY),
(11, 'farmer', 'Rokeya Khatun', 'farmer9@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000009', 'Kumarkhali Upazila, Kushtia', 1, NOW() - INTERVAL 51 DAY),
(12, 'farmer', 'Anwar Hossain', 'farmer10@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000010', 'Boalmari Upazila, Faridpur', 1, NOW() - INTERVAL 50 DAY),
(13, 'farmer', 'Selina Parvin', 'farmer11@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000011', 'Gurudaspur Upazila, Natore', 1, NOW() - INTERVAL 49 DAY),
(14, 'farmer', 'Kamal Pasha', 'farmer12@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000012', 'Sirajdikhan Upazila, Munshiganj', 1, NOW() - INTERVAL 48 DAY),
(15, 'farmer', 'Nurjahan Bibi', 'farmer13@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000013', 'Mithapukur Upazila, Rangpur', 1, NOW() - INTERVAL 47 DAY),
(16, 'farmer', 'Delwar Molla', 'farmer14@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000014', 'Kapasia Upazila, Gazipur', 1, NOW() - INTERVAL 46 DAY),
(17, 'farmer', 'Tahmina Sultana', 'farmer15@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000015', 'Rupganj Upazila, Narayanganj', 1, NOW() - INTERVAL 45 DAY),
(18, 'farmer', 'Biren Chandra Roy', 'farmer16@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000016', 'Birganj Upazila, Dinajpur', 1, NOW() - INTERVAL 44 DAY),
(19, 'farmer', 'Shafiqul Islam', 'farmer17@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000017', 'Madhupur Upazila, Tangail', 1, NOW() - INTERVAL 43 DAY),
(20, 'farmer', 'Rina Das', 'farmer18@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000018', 'Sreemangal Upazila, Moulvibazar', 1, NOW() - INTERVAL 42 DAY),
(21, 'farmer', 'Jalal Gazi', 'farmer19@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000019', 'Kalapara Upazila, Patuakhali', 1, NOW() - INTERVAL 41 DAY),
(22, 'farmer', 'Monira Ferdousi', 'farmer20@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000020', 'Banaripara Upazila, Barishal', 1, NOW() - INTERVAL 40 DAY),
(23, 'farmer', 'Abul Kalam Azad', 'farmer21@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000021', 'Chunarughat Upazila, Habiganj', 1, NOW() - INTERVAL 39 DAY),
(24, 'farmer', 'Moslem Sheikh', 'farmer22@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000022', 'Manda Upazila, Naogaon', 1, NOW() - INTERVAL 38 DAY),
(25, 'farmer', 'Sufia Pramanik', 'farmer23@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000023', 'Aditmari Upazila, Lalmonirhat', 1, NOW() - INTERVAL 37 DAY),
(26, 'farmer', 'Rafiqul Alam', 'farmer24@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000024', 'Trishal Upazila, Mymensingh', 1, NOW() - INTERVAL 36 DAY),
(27, 'farmer', 'Laily Mahmud', 'farmer25@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000025', 'Shahjadpur Upazila, Sirajganj', 1, NOW() - INTERVAL 35 DAY),
(28, 'farmer', 'Gopal Mondal', 'farmer26@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000026', 'Shyamnagar Upazila, Satkhira', 1, NOW() - INTERVAL 34 DAY),
(29, 'farmer', 'Hasina Mamun', 'farmer27@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000027', 'Alamdanga Upazila, Chuadanga', 1, NOW() - INTERVAL 33 DAY),
(30, 'farmer', 'Tanvir Ahmed', 'farmer28@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000028', 'Ishwardi Upazila, Pabna', 1, NOW() - INTERVAL 32 DAY),
(31, 'farmer', 'Jahanara Khanam', 'farmer29@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000029', 'Mujibnagar Upazila, Meherpur', 1, NOW() - INTERVAL 31 DAY),
(32, 'farmer', 'Saiful Talukder', 'farmer30@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000030', 'Lohagara Upazila, Narail', 1, NOW() - INTERVAL 30 DAY),
(33, 'farmer', 'Parul Rani Saha', 'farmer31@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000031', 'Shalikha Upazila, Magura', 1, NOW() - INTERVAL 29 DAY),
(34, 'farmer', 'Ashraful Haque', 'farmer32@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000032', 'Fulchhari Upazila, Gaibandha', 1, NOW() - INTERVAL 28 DAY),
(35, 'farmer', 'Nasrin Haider', 'farmer33@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000033', 'Ranisankail Upazila, Thakurgaon', 1, NOW() - INTERVAL 27 DAY),
(36, 'farmer', 'Mahbub Sarder', 'farmer34@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000034', 'Domar Upazila, Nilphamari', 1, NOW() - INTERVAL 26 DAY),
(37, 'farmer', 'Sharmin Siddiqua', 'farmer35@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000035', 'Pangsha Upazila, Rajbari', 1, NOW() - INTERVAL 25 DAY),
(38, 'farmer', 'Abdur Rob', 'farmer36@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000036', 'Ulipur Upazila, Kurigram', 1, NOW() - INTERVAL 24 DAY),
(39, 'farmer', 'Kulsum Patwari', 'farmer37@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000037', 'Matlab Upazila, Chandpur', 1, NOW() - INTERVAL 23 DAY),
(40, 'farmer', 'Aung Thowai Prue', 'farmer38@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000038', 'Matiranga Upazila, Khagrachari', 1, NOW() - INTERVAL 22 DAY),
(41, 'farmer', 'Habibur Mridha', 'farmer39@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000039', 'Panchbibi Upazila, Joypurhat', 1, NOW() - INTERVAL 21 DAY),
(42, 'farmer', 'Sushmita Chakma', 'farmer40@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000040', 'Kaptai Upazila, Rangamati', 1, NOW() - INTERVAL 20 DAY),
(43, 'farmer', 'Mannan Akanda', 'farmer41@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000041', 'Bakshiganj Upazila, Jamalpur', 1, NOW() - INTERVAL 19 DAY),
(44, 'farmer', 'Nazma Majumder', 'farmer42@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000042', 'Companiganj Upazila, Noakhali', 1, NOW() - INTERVAL 18 DAY),
(45, 'farmer', 'Zakir Bhuiyan', 'farmer43@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000043', 'Chhagalnaiya Upazila, Feni', 1, NOW() - INTERVAL 17 DAY),
(46, 'farmer', 'Kyaw Sein Rakhine', 'farmer44@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000044', 'Ramu Upazila, Cox''s Bazar', 1, NOW() - INTERVAL 16 DAY),
(47, 'farmer', 'Nasima Kabir', 'farmer45@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000045', 'Sitakunda Upazila, Chattogram', 1, NOW() - INTERVAL 15 DAY),
(48, 'farmer', 'Ataur Sarkar', 'farmer46@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000046', 'Tetulia Upazila, Panchagarh', 1, NOW() - INTERVAL 14 DAY),
(49, 'farmer', 'Rehana Nahar', 'farmer47@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000047', 'Jhenaigati Upazila, Sherpur', 1, NOW() - INTERVAL 13 DAY),
(50, 'farmer', 'Golam Mostafa', 'farmer48@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000048', 'Gomastapur Upazila, Chapainawabganj', 1, NOW() - INTERVAL 12 DAY),
(51, 'farmer', 'Farhana Yasmin', 'farmer49@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000049', 'Bajitpur Upazila, Kishoreganj', 1, NOW() - INTERVAL 11 DAY),
(52, 'farmer', 'Sukumar Hajong', 'farmer50@greencart.test', '$2a$10$ZaGkXjE7KpjRdkv3zFM0KOCWXP82rI6/BXgP659XKUzL3efBqJNTq', '01711000050', 'Durgapur Upazila, Netrokona', 1, NOW() - INTERVAL 10 DAY);

INSERT INTO customers (user_id, created_at) VALUES
(2, NOW() - INTERVAL 40 DAY);

INSERT INTO farmers (user_id, farm_name, origin, about, created_at) VALUES
(3, 'Sobuj Khamar', 'Bogura', 'Family-run vegetable farm on the banks of the Karatoya. We harvest in the morning and ship the same day.', NOW() - INTERVAL 80 DAY),
(4, 'Padma Orchard', 'Rajshahi', 'Third-generation mango and fruit growers from the heart of Rajshahi.', NOW() - INTERVAL 75 DAY),
(5, 'Haor Fresh Agro', 'Sylhet', 'Rice, dairy and pantry staples from the haor region.', NOW() - INTERVAL 70 DAY),
(6, 'Jashore Sobji Ghor', 'Jashore', 'Vegetable growers from Jashore, the vegetable basket of Bangladesh. Winter greens and khejur gur are our speciality.', NOW() - INTERVAL 60 DAY),
(7, 'Hill Track Orchard', 'Bandarban', 'Hillside orchard growing papaya, malta and dragon fruit without chemical sprays.', NOW() - INTERVAL 55 DAY),
(8, 'Gomti Green Fields', 'Cumilla', 'Tomato and vegetable growers on the fertile plains beside the Gomti river.', NOW() - INTERVAL 54 DAY),
(9, 'Meghna Sobji Bari', 'Narsingdi', 'Small family farm known for long purple brinjal and fresh greens.', NOW() - INTERVAL 53 DAY),
(10, 'Dhaleshwari Farm', 'Manikganj', 'Winter vegetable farm specialising in sweet, crunchy carrots.', NOW() - INTERVAL 52 DAY),
(11, 'Gorai Chili Garden', 'Kushtia', 'Chili and spice growers who pick every batch fresh before delivery.', NOW() - INTERVAL 51 DAY),
(12, 'Kumar Nodi Krishi', 'Faridpur', 'Onion growers from Faridpur, one of the country''s main onion districts.', NOW() - INTERVAL 50 DAY),
(13, 'Chalan Beel Agro', 'Natore', 'Garlic and spice crops grown on the edge of Chalan Beel.', NOW() - INTERVAL 49 DAY),
(14, 'Ichamati Khamar', 'Munshiganj', 'Cucumber and salad vegetables grown close to Dhaka and sent out the same day.', NOW() - INTERVAL 48 DAY),
(15, 'Teesta Kumra Bari', 'Rangpur', 'Pumpkin and gourd farm in the north, using compost from our own cattle.', NOW() - INTERVAL 47 DAY),
(16, 'Bhawal Shak Sobji', 'Gazipur', 'Leafy greens cut at dawn and tied into fresh bunches.', NOW() - INTERVAL 46 DAY),
(17, 'Shitalakshya Greens', 'Narayanganj', 'Grows broccoli and other winter vegetables near the Shitalakshya river.', NOW() - INTERVAL 45 DAY),
(18, 'Punarbhaba Bhutta Khet', 'Dinajpur', 'Sweet corn and maize growers from the northern plains.', NOW() - INTERVAL 44 DAY),
(19, 'Madhupur Kola Bagan', 'Tangail', 'Banana gardens on the red soil of the Madhupur tract.', NOW() - INTERVAL 43 DAY),
(20, 'Sreemangal Anaras Bagan', 'Moulvibazar', 'Pineapple growers on the tea-garden hills of Sreemangal.', NOW() - INTERVAL 42 DAY),
(21, 'Kuakata Tormuj Khet', 'Patuakhali', 'Watermelons grown on the coastal sandy soil near Kuakata.', NOW() - INTERVAL 41 DAY),
(22, 'Kirtankhola Narikel Bagan', 'Barishal', 'Coconut and daab groves in the canals of Barishal.', NOW() - INTERVAL 40 DAY),
(23, 'Khowai Lebu Bagan', 'Habiganj', 'Kagoji lemon gardens at the foot of the Habiganj hills.', NOW() - INTERVAL 39 DAY),
(24, 'Barind Dhan Ghor', 'Naogaon', 'Rice farmers and millers from Naogaon, the rice bowl of the Barind.', NOW() - INTERVAL 38 DAY),
(25, 'Dharla Char Badam', 'Lalmonirhat', 'Peanuts grown on the river chars and dried in the sun.', NOW() - INTERVAL 37 DAY),
(26, 'Brahmaputra Poultry', 'Mymensingh', 'Free-roaming hens and eggs collected fresh every morning.', NOW() - INTERVAL 36 DAY),
(27, 'Bathan Dairy', 'Sirajganj', 'Dairy family from the Bathan grazing lands of Shahjadpur.', NOW() - INTERVAL 35 DAY),
(28, 'Sundarban Mou Ghor', 'Satkhira', 'Mawali family collecting wild honey on the edge of the Sundarbans.', NOW() - INTERVAL 34 DAY),
(29, 'Mathabhanga Krishi Khamar', 'Chuadanga', 'Winter cabbage and cauliflower growers.', NOW() - INTERVAL 33 DAY),
(30, 'Ishwardi Mushroom House', 'Pabna', 'Indoor mushroom farm growing on rice straw.', NOW() - INTERVAL 32 DAY),
(31, 'Mujibnagar Greenhouse', 'Meherpur', 'Greenhouse growers of capsicum and salad vegetables.', NOW() - INTERVAL 31 DAY),
(32, 'Chitra Polyhouse', 'Narail', 'Polyhouse farm known for sweet, fully ripened red capsicum.', NOW() - INTERVAL 30 DAY),
(33, 'Madhumati Agro', 'Magura', 'Young farm growing yellow capsicum and new vegetables.', NOW() - INTERVAL 29 DAY),
(34, 'Ghaghot Char Khamar', 'Gaibandha', 'Sweet potatoes grown on the sandy river chars of Gaibandha.', NOW() - INTERVAL 28 DAY),
(35, 'Tangon Beet Farm', 'Thakurgaon', 'Cool-season beetroot from the far north of the country.', NOW() - INTERVAL 27 DAY),
(36, 'Saidpur Sobji Ghor', 'Nilphamari', 'Leeks, spring onions and winter herbs.', NOW() - INTERVAL 26 DAY),
(37, 'Goalanda Tomato Bari', 'Rajbari', 'Vine tomatoes grown on trellises and picked with the stem on.', NOW() - INTERVAL 25 DAY),
(38, 'Jinjiram Char Krishi', 'Kurigram', 'Large salad tomatoes from the Brahmaputra chars.', NOW() - INTERVAL 24 DAY),
(39, 'Dakatia Lebu Bagan', 'Chandpur', 'Seedless lime orchard near the meeting of the Padma and Meghna.', NOW() - INTERVAL 23 DAY),
(40, 'Alutila Hill Garden', 'Khagrachari', 'Hill garden growing papaya and bananas without chemical sprays.', NOW() - INTERVAL 22 DAY),
(41, 'Tulshiganga Fruit Garden', 'Joypurhat', 'Pomegranate and guava growers from the north-west.', NOW() - INTERVAL 21 DAY),
(42, 'Kaptai Hill Orchard', 'Rangamati', 'Malta and citrus orchard on the hills above Kaptai lake.', NOW() - INTERVAL 20 DAY),
(43, 'Bakshiganj Komola Bagan', 'Jamalpur', 'Easy-peel mandarins from the hills along the Meghalaya border.', NOW() - INTERVAL 19 DAY),
(44, 'Bamni Phol Bagan', 'Noakhali', 'Bangi melons and summer fruit from the coastal plains.', NOW() - INTERVAL 18 DAY),
(45, 'Muhuri Fruit Farm', 'Feni', 'Grows honeydew and other melons in the dry season.', NOW() - INTERVAL 17 DAY),
(46, 'Ramu Hill Orchard', 'Cox''s Bazar', 'Hill orchard growing avocado and tropical fruit.', NOW() - INTERVAL 16 DAY),
(47, 'Sitakunda Citrus Garden', 'Chattogram', 'Grapefruit and citrus on the slopes of the Sitakunda hills.', NOW() - INTERVAL 15 DAY),
(48, 'Tetulia Fruit Garden', 'Panchagarh', 'Fruit garden in the coolest corner of the country, near the Himalayan foothills.', NOW() - INTERVAL 14 DAY),
(49, 'Garo Pahar Orchard', 'Sherpur', 'Pears and fruit grown at the foot of the Garo hills.', NOW() - INTERVAL 13 DAY),
(50, 'Mahananda Aam Bagan', 'Chapainawabganj', 'Mango orchard family from Chapainawabganj, famous for Fazli and Langra.', NOW() - INTERVAL 12 DAY),
(51, 'Narsunda Strawberry Farm', 'Kishoreganj', 'Winter strawberry growers using raised beds and drip watering.', NOW() - INTERVAL 11 DAY),
(52, 'Someshwari Kola Bagan', 'Netrokona', 'Champa banana gardens near the Someshwari river.', NOW() - INTERVAL 10 DAY);

INSERT INTO products (id, farmer_id, name, category, unit, price, stock, img_key, description, active) VALUES
(1, 8, 'Tomato', 'Vegetables', 'kg', 80, 120, 'tomato', 'Vine-ripened red tomatoes, firm and juicy. Good for salad and curry.', 1),
(2, 3, 'Potato', 'Vegetables', 'kg', 35, 400, 'potato', 'Bogura potatoes, washed and sorted. Stores well for weeks.', 1),
(3, 9, 'Brinjal (Begun)', 'Vegetables', 'kg', 60, 90, 'brinjal', 'Long purple brinjal, tender with few seeds. Perfect for begun bhaja.', 1),
(4, 10, 'Carrot', 'Vegetables', 'kg', 70, 75, 'carrot', 'Sweet, crunchy winter carrots.', 1),
(5, 11, 'Green Chili', 'Vegetables', '250 g', 40, 60, 'chili', 'Fresh hot green chilies, picked the day before delivery.', 1),
(6, 12, 'Onion', 'Vegetables', 'kg', 65, 300, 'onion', 'Local deshi onion with a strong flavour.', 1),
(7, 13, 'Garlic', 'Vegetables', '500 g', 110, 80, 'garlic', 'Deshi garlic, small cloves, strong aroma.', 1),
(8, 14, 'Cucumber', 'Vegetables', 'kg', 50, 70, 'cucumber', 'Crisp green cucumbers for salad.', 1),
(9, 15, 'Sweet Pumpkin', 'Vegetables', 'piece', 90, 40, 'pumpkin', 'Whole sweet pumpkin, about 1.5 to 2 kg each.', 1),
(10, 16, 'Spinach (Palong Shak)', 'Vegetables', 'bunch', 20, 5, 'spinach', 'Fresh leafy palong shak, tied in bunches.', 1),
(11, 17, 'Broccoli', 'Vegetables', 'piece', 55, 0, 'broccoli', 'Tight green heads, around 400 g each. Winter season only.', 1),
(12, 18, 'Sweet Corn', 'Vegetables', 'piece', 25, 150, 'corn', 'Sweet corn on the cob, great boiled or grilled.', 1),
(13, 4, 'Mango', 'Fruits', 'kg', 140, 200, 'mango', 'Rajshahi mangoes: fibreless, very sweet, naturally ripened.', 1),
(14, 19, 'Banana', 'Fruits', 'dozen', 90, 110, 'banana', 'Ripe bananas, sold by the dozen.', 1),
(15, 20, 'Pineapple', 'Fruits', 'piece', 60, 65, 'pineapple', 'Sweet honey-queen pineapple, medium size.', 1),
(16, 21, 'Watermelon', 'Fruits', 'kg', 45, 500, 'watermelon', 'Red, juicy watermelon. Whole fruits weigh 3 to 5 kg.', 1),
(17, 22, 'Green Coconut (Daab)', 'Fruits', 'piece', 80, 90, 'coconut', 'Tender green coconut full of sweet water.', 1),
(18, 23, 'Lemon', 'Fruits', '4 pieces', 30, 140, 'lemon', 'Fragrant kagoji lemons.', 1),
(19, 24, 'Miniket Rice', 'Grains & Pulses', 'kg', 78, 1000, 'rice', 'Polished miniket rice, clean and stone-free.', 1),
(20, 25, 'Peanuts', 'Grains & Pulses', '500 g', 95, 85, 'peanut', 'Sun-dried raw peanuts in the shell.', 1),
(21, 26, 'Farm Eggs', 'Dairy & Eggs', 'dozen', 150, 160, 'egg', 'Brown eggs from free-roaming hens, collected daily.', 1),
(22, 27, 'Fresh Cow Milk', 'Dairy & Eggs', 'litre', 90, 50, 'milk', 'Pasteurised full-cream milk, delivered chilled.', 1),
(23, 28, 'Sundarban Honey', 'Others', '500 g', 450, 35, 'honey', 'Pure khalisha flower honey collected by mawalis of the Sundarbans.', 1),
(24, 29, 'Cabbage (Badhakopi)', 'Vegetables', 'piece', 40, 95, 'cabbage', 'Crisp green cabbage, 1 to 1.5 kg each.', 1),
(25, 5, 'Ginger (Ada)', 'Vegetables', '250 g', 60, 70, 'ginger', 'Spicy deshi ginger from the Sylhet hills.', 1),
(26, 30, 'Button Mushroom', 'Vegetables', '200 g', 90, 4, 'mushroom', 'Fresh brown button mushrooms grown indoors on rice straw.', 1),
(27, 31, 'Green Capsicum', 'Vegetables', '500 g', 110, 40, 'capsicum', 'Glossy, firm green capsicum for stir-fries and salads.', 1),
(28, 32, 'Red Capsicum', 'Vegetables', '500 g', 160, 25, 'redcapsicum', 'Sweet, fully ripened red capsicum.', 1),
(29, 33, 'Yellow Capsicum', 'Vegetables', '500 g', 160, 18, 'yellowcapsicum', 'Mild and sweet yellow capsicum.', 1),
(30, 34, 'Sweet Potato (Mishti Alu)', 'Vegetables', 'kg', 55, 120, 'sweetpotato', 'Sweet potatoes from the sandy chars of Gaibandha.', 1),
(31, 35, 'Beetroot', 'Vegetables', 'kg', 90, 45, 'beetroot', 'Earthy winter beetroot, good for salad and juice.', 1),
(32, 6, 'Zucchini', 'Vegetables', 'kg', 120, 3, 'zucchini', 'Tender green zucchini, grown in Jashore in the cool season.', 1),
(33, 36, 'Leek', 'Vegetables', 'bunch', 60, 20, 'leek', 'Mild, sweet leeks for soups and stir-fries.', 1),
(34, 37, 'Vine Tomato', 'Vegetables', 'kg', 120, 50, 'vinetomato', 'Small, sweet tomatoes still on the vine.', 1),
(35, 38, 'Big Salad Tomato', 'Vegetables', 'kg', 110, 35, 'beeftomato', 'Large, meaty tomatoes for slicing.', 1),
(36, 39, 'Seedless Lime', 'Fruits', '4 pieces', 40, 120, 'lime', 'Juicy seedless limes with a fresh, sharp taste.', 1),
(37, 40, 'Papaya (Pepe)', 'Fruits', 'piece', 70, 40, 'papaya', 'Ripe papaya, around 1 kg each.', 1),
(38, 41, 'Pomegranate (Dalim)', 'Fruits', 'kg', 320, 30, 'pomegranate', 'Deep red pomegranates full of juicy seeds.', 1),
(39, 42, 'Sweet Orange (Malta)', 'Fruits', 'kg', 160, 55, 'malta', 'Juicy sweet oranges from the hills.', 1),
(40, 43, 'Mandarin (Komola)', 'Fruits', 'kg', 200, 0, 'komola', 'Easy-peel hill mandarins. In season from December.', 1),
(41, 44, 'Bangi Melon', 'Fruits', 'piece', 90, 30, 'bangi', 'Fragrant, soft bangi melon, about 1 kg each.', 1),
(42, 45, 'Honeydew Melon', 'Fruits', 'piece', 150, 12, 'honeydew', 'Sweet yellow melon with pale, crisp flesh.', 1),
(43, 7, 'Passion Fruit', 'Fruits', '250 g', 140, 22, 'passion', 'Tangy, aromatic passion fruit from the Bandarban hills.', 1),
(44, 46, 'Avocado', 'Fruits', 'piece', 180, 8, 'avocado', 'Creamy avocados from a hill orchard.', 1),
(45, 47, 'Red Grapefruit', 'Fruits', 'kg', 220, 15, 'grapefruit', 'Juicy, slightly bitter red grapefruit.', 1),
(46, 48, 'Green Apple', 'Fruits', 'kg', 280, 20, 'greenapple', 'Crisp, tart green apples.', 1),
(47, 49, 'Pear (Nashpati)', 'Fruits', 'kg', 260, 18, 'pear', 'Sweet, juicy pears.', 1),
(49, 51, 'Strawberry', 'Fruits', '250 g', 180, 12, 'strawberry', 'Sweet winter strawberries grown in Kishoreganj.', 1),
(51, 48, 'Kiwi', 'Fruits', '250 g', 160, 25, 'kiwi', 'Tangy-sweet kiwis with bright green flesh, grown in Tetulia.', 1),
(52, 49, 'Peach', 'Fruits', 'kg', 380, 18, 'peach', 'Soft, fragrant peaches from the foot of the Garo hills.', 1);

INSERT INTO orders (id, customer_id, contact_name, phone, address, subtotal, delivery_fee, total, payment_method, payment_status, status, created_at) VALUES
(1001, 2, 'Nusrat Jahan', '01811000001', 'House 12, Road 5, Dhanmondi, Dhaka 1205', 300, 60, 360, 'cod', 'paid', 'Delivered', NOW() - INTERVAL 7 DAY);
INSERT INTO order_items (order_id, product_id, qty, price) VALUES
(1001, 13, 1, 140),
(1001, 1, 2, 80);
INSERT INTO payments (order_id, method, amount, status, paid_at) VALUES (1001, 'cod', 360, 'paid', NOW() - INTERVAL 7 DAY);

INSERT INTO reviews (id, product_id, customer_id, rating, comment, created_at) VALUES
(1, 13, 2, 5, 'Very sweet and arrived in perfect condition. Will order again.', NOW() - INTERVAL 5 DAY);

ALTER TABLE orders AUTO_INCREMENT = 1002;
