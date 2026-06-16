-- ================================================================
-- Great Human Inventions — Supabase Schema
-- Run this in: Supabase Dashboard → SQL Editor → New Query
-- ================================================================

-- Products
CREATE TABLE IF NOT EXISTS products (
  slug        TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  price       INTEGER NOT NULL,           -- USD, whole dollars
  collection  TEXT NOT NULL,
  image       TEXT NOT NULL DEFAULT '/products/magnetic-cable-dock.png',
  alt         TEXT NOT NULL DEFAULT '',
  summary     TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  benefits    TEXT[] NOT NULL DEFAULT '{}',
  details     TEXT[] NOT NULL DEFAULT '{}',
  rating      NUMERIC(3,1) NOT NULL DEFAULT 5.0,
  reviews     INTEGER NOT NULL DEFAULT 0,
  inventory   INTEGER NOT NULL DEFAULT 0,
  status      TEXT NOT NULL DEFAULT 'active',  -- active | draft | archived
  supplier    TEXT NOT NULL DEFAULT '',
  margin      INTEGER NOT NULL DEFAULT 40,     -- percentage
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Orders
CREATE TABLE IF NOT EXISTS orders (
  id               TEXT PRIMARY KEY,  -- GHI-XXXXX
  customer_name    TEXT NOT NULL,
  customer_email   TEXT NOT NULL,
  customer_phone   TEXT NOT NULL DEFAULT '',
  shipping_address TEXT NOT NULL DEFAULT '',
  total            INTEGER NOT NULL,  -- INR whole rupees
  payment_status   TEXT NOT NULL DEFAULT 'pending',  -- pending | paid | refunded
  gateway          TEXT NOT NULL DEFAULT 'pending',  -- razorpay | phonepe | manual | pending
  fulfillment      TEXT NOT NULL DEFAULT 'new',      -- new | packed | shipped | delivered | returned
  tracking_number  TEXT,
  carrier          TEXT,
  items            JSONB NOT NULL DEFAULT '[]',      -- [{slug, name, price, quantity}]
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Customers (upserted on order creation)
CREATE TABLE IF NOT EXISTS customers (
  id          TEXT PRIMARY KEY,          -- CUST-XXXXX
  name        TEXT NOT NULL,
  email       TEXT NOT NULL UNIQUE,
  phone       TEXT NOT NULL DEFAULT '',
  city        TEXT NOT NULL DEFAULT '',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS orders_customer_email_idx ON orders (customer_email);
CREATE INDEX IF NOT EXISTS orders_fulfillment_idx ON orders (fulfillment);
CREATE INDEX IF NOT EXISTS orders_payment_status_idx ON orders (payment_status);
CREATE INDEX IF NOT EXISTS products_status_idx ON products (status);
CREATE INDEX IF NOT EXISTS products_collection_idx ON products (collection);
