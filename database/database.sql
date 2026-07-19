-- =========================================================
-- IBRAR CLOTH HOUSE — Database Schema
-- This schema mirrors the data currently stored in the
-- browser (localStorage) so the site can be moved onto a
-- real SQL backend later without changing the data shape.
-- Compatible with MySQL / MariaDB / SQLite (minor tweaks).
-- =========================================================

CREATE DATABASE IF NOT EXISTS ibrar_cloth_house;
USE ibrar_cloth_house;

-- ---------- Admin ----------
CREATE TABLE admin (
  id INT PRIMARY KEY AUTO_INCREMENT,
  password_hash VARCHAR(255) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ---------- Brands ----------
CREATE TABLE brands (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL UNIQUE,
  logo_url VARCHAR(255),
  is_active BOOLEAN DEFAULT TRUE     -- admin toggles this off when a brand is out of stock
);

-- ---------- Categories ----------
CREATE TABLE categories (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL,        -- men / women / kids / baskets / bedsheets
  parent_id INT NULL,               -- for boys/girls under kids
  FOREIGN KEY (parent_id) REFERENCES categories(id)
);

-- ---------- Products ----------
CREATE TABLE products (
  id VARCHAR(20) PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  brand_id INT,
  category_id INT,
  sub_category VARCHAR(100),
  gender VARCHAR(20),
  age_group VARCHAR(20),
  price DECIMAL(10,2) NOT NULL,
  discount_percent DECIMAL(5,2) DEFAULT 0,
  stock_quantity INT DEFAULT 0,
  material VARCHAR(100),
  fabric VARCHAR(150),
  description TEXT,
  sku VARCHAR(50),
  rating DECIMAL(2,1) DEFAULT 0,
  is_featured BOOLEAN DEFAULT FALSE,
  is_new_arrival BOOLEAN DEFAULT FALSE,
  is_best_seller BOOLEAN DEFAULT FALSE,
  is_available BOOLEAN DEFAULT TRUE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (brand_id) REFERENCES brands(id),
  FOREIGN KEY (category_id) REFERENCES categories(id)
);

-- ---------- Product Images (multiple images per product) ----------
CREATE TABLE product_images (
  id INT PRIMARY KEY AUTO_INCREMENT,
  product_id VARCHAR(20),
  image_url VARCHAR(255) NOT NULL,
  sort_order INT DEFAULT 0,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- ---------- Product Sizes ----------
CREATE TABLE product_sizes (
  id INT PRIMARY KEY AUTO_INCREMENT,
  product_id VARCHAR(20),
  size_label VARCHAR(20) NOT NULL,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- ---------- Product Colors ----------
CREATE TABLE product_colors (
  id INT PRIMARY KEY AUTO_INCREMENT,
  product_id VARCHAR(20),
  color_hex VARCHAR(10) NOT NULL,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- ---------- Customers ----------
CREATE TABLE customers (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  address VARCHAR(255),
  city VARCHAR(100),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ---------- Orders ----------
CREATE TABLE orders (
  id VARCHAR(30) PRIMARY KEY,
  customer_id INT,
  total_amount DECIMAL(10,2),
  notes TEXT,
  status VARCHAR(30) DEFAULT 'Pending',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id)
);

-- ---------- Order Items ----------
CREATE TABLE order_items (
  id INT PRIMARY KEY AUTO_INCREMENT,
  order_id VARCHAR(30),
  product_id VARCHAR(20),
  size_label VARCHAR(20),
  color_hex VARCHAR(10),
  quantity INT NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id)
);

-- ---------- Reviews ----------
CREATE TABLE reviews (
  id INT PRIMARY KEY AUTO_INCREMENT,
  product_id VARCHAR(20),
  customer_name VARCHAR(100),
  rating INT CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- ---------- Store-wide Testimonials (not tied to a specific product) ----------
CREATE TABLE store_reviews (
  id INT PRIMARY KEY AUTO_INCREMENT,
  customer_name VARCHAR(100),
  city VARCHAR(100),
  rating INT CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ---------- Wishlist ----------
CREATE TABLE wishlist (
  id INT PRIMARY KEY AUTO_INCREMENT,
  customer_id INT,
  product_id VARCHAR(20),
  added_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id),
  FOREIGN KEY (product_id) REFERENCES products(id)
);

-- ---------- Cart ----------
CREATE TABLE cart (
  id INT PRIMARY KEY AUTO_INCREMENT,
  customer_id INT,
  product_id VARCHAR(20),
  size_label VARCHAR(20),
  color_hex VARCHAR(10),
  quantity INT DEFAULT 1,
  FOREIGN KEY (customer_id) REFERENCES customers(id),
  FOREIGN KEY (product_id) REFERENCES products(id)
);

-- ---------- Sample seed data ----------
INSERT INTO admin (password_hash) VALUES ('brand'); -- replace with a real hash in production

INSERT INTO brands (name) VALUES
('Nike'),('Adidas'),('Levi''s'),('Outfitters'),('Breakout'),
('Ideas'),('Engine'),('Bonanza'),('J.'),('Sapphire'),('Khaadi');

INSERT INTO categories (name, parent_id) VALUES
('men', NULL), ('women', NULL), ('kids', NULL), ('baskets', NULL), ('bedsheets', NULL);
