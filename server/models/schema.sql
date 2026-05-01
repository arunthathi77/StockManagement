-- =============================================
-- Smart Inventory Spare Management System
-- PostgreSQL Database Schema
-- =============================================

-- Create database (run this manually if needed)
-- CREATE DATABASE stockdb;

-- Drop tables if they exist (for clean setup)
DROP TABLE IF EXISTS reports CASCADE;
DROP TABLE IF EXISTS payments CASCADE;
DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- =============================================
-- USERS TABLE
-- =============================================
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(100) UNIQUE NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) DEFAULT 'customer' CHECK (role IN ('owner', 'admin', 'customer')),
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'blocked')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- PRODUCTS TABLE
-- =============================================
CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  category VARCHAR(100) DEFAULT 'General',
  quantity INTEGER DEFAULT 0 CHECK (quantity >= 0),
  price NUMERIC(10, 2) DEFAULT 0.00 CHECK (price >= 0),
  min_stock INTEGER DEFAULT 10,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- ORDERS TABLE
-- =============================================
CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  total_price NUMERIC(10, 2) DEFAULT 0.00,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'cancelled', 'completed')),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- PAYMENTS TABLE
-- =============================================
CREATE TABLE payments (
  id SERIAL PRIMARY KEY,
  order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
  amount NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'failed', 'refunded')),
  payment_method VARCHAR(50) DEFAULT 'cash',
  paid_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- REPORTS TABLE
-- =============================================
CREATE TABLE reports (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  activity VARCHAR(200) NOT NULL,
  details TEXT,
  ip_address VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- INDEXES
-- =============================================
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_payments_status ON payments(status);
CREATE INDEX idx_reports_user_id ON reports(user_id);

-- =============================================
-- SEED DATA
-- =============================================

-- Insert owner user (password: owner123)
INSERT INTO users (username, email, password_hash, role, status)
VALUES (
  'owner',
  'owner@stockmanager.com',
  '$2a$10$ZhV3eXdL/Q470FzqXOcx1u7Oz2GXWdspRle37rL.S51NDJ9QqWcpi',
  'owner',
  'active'
);

-- Insert sample customers
INSERT INTO users (username, email, password_hash, role, status)
VALUES
  ('john_doe', 'john@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lHHi', 'customer', 'active'),
  ('jane_smith', 'jane@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lHHi', 'customer', 'active'),
  ('bob_wilson', 'bob@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lHHi', 'customer', 'blocked');

-- Insert sample products
INSERT INTO products (name, category, quantity, price, min_stock)
VALUES
  ('Brake Pad Set', 'Brakes', 50, 1250.00, 10),
  ('Engine Oil Filter', 'Engine', 100, 350.00, 20),
  ('Spark Plug', 'Engine', 200, 150.00, 30),
  ('Air Filter', 'Engine', 75, 450.00, 15),
  ('Clutch Plate', 'Transmission', 30, 2800.00, 5),
  ('Alternator Belt', 'Electrical', 60, 680.00, 10),
  ('Radiator Cap', 'Cooling', 90, 280.00, 15),
  ('Wheel Bearing', 'Suspension', 40, 1850.00, 8),
  ('Fuel Pump', 'Fuel System', 25, 3200.00, 5),
  ('Battery Terminal', 'Electrical', 120, 180.00, 20);

-- Insert sample orders
INSERT INTO orders (product_id, user_id, quantity, total_price, status)
VALUES
  (1, 2, 2, 2500.00, 'pending'),
  (3, 3, 5, 750.00, 'accepted'),
  (5, 2, 1, 2800.00, 'pending'),
  (2, 3, 3, 1050.00, 'completed'),
  (4, 4, 2, 900.00, 'cancelled');

-- Insert sample payments
INSERT INTO payments (order_id, amount, status, paid_at)
VALUES
  (1, 2500.00, 'pending', NULL),
  (2, 750.00, 'paid', CURRENT_TIMESTAMP),
  (3, 2800.00, 'pending', NULL),
  (4, 1050.00, 'paid', CURRENT_TIMESTAMP),
  (5, 900.00, 'refunded', NULL);

-- Insert sample reports
INSERT INTO reports (user_id, activity, details)
VALUES
  (2, 'User Login', 'Logged in from Chrome browser'),
  (3, 'Order Placed', 'Placed order for Spark Plug x5'),
  (2, 'Order Placed', 'Placed order for Brake Pad Set x2'),
  (4, 'User Login', 'Logged in from Firefox browser'),
  (3, 'Order Completed', 'Order #4 marked as completed');
