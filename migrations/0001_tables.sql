-- All times are seconds since 1970 (UTC). They are shown in Asia/Dhaka time (UTC+6).
CREATE TABLE products (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, name_bn TEXT NOT NULL DEFAULT '', type TEXT NOT NULL CHECK (type IN ('perfume','attar')),
  cats TEXT NOT NULL DEFAULT '[]', popular INTEGER NOT NULL DEFAULT 0, photo TEXT NOT NULL DEFAULT '', gallery TEXT NOT NULL DEFAULT '[]', search TEXT NOT NULL DEFAULT '',
  en TEXT NOT NULL DEFAULT '', bn TEXT NOT NULL DEFAULT '', out INTEGER NOT NULL DEFAULT 0, sort INTEGER NOT NULL DEFAULT 0
);
-- price NULL = coming soon, stock NULL = not counted
CREATE TABLE sizes (
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE, ml INTEGER NOT NULL CHECK (ml > 0),
  price INTEGER CHECK (price >= 0), stock INTEGER CHECK (stock >= 0), PRIMARY KEY (product_id, ml)
);
CREATE TABLE photos (id TEXT PRIMARY KEY, type TEXT NOT NULL, data BLOB NOT NULL, created_at INTEGER NOT NULL);
CREATE TABLE settings (id INTEGER PRIMARY KEY CHECK (id = 1), data TEXT NOT NULL);
CREATE TABLE orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT, key TEXT NOT NULL UNIQUE, created_at INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','confirmed','shipped','delivered','cancelled')),
  name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT NOT NULL DEFAULT '', zone TEXT NOT NULL CHECK (zone IN ('in','out')),
  division TEXT NOT NULL, district TEXT NOT NULL, thana TEXT NOT NULL DEFAULT '', address TEXT NOT NULL, notes TEXT NOT NULL DEFAULT '', lang TEXT NOT NULL DEFAULT 'en',
  pay TEXT NOT NULL, sender TEXT NOT NULL DEFAULT '', trx TEXT NOT NULL DEFAULT '',
  goods INTEGER NOT NULL, gifts INTEGER NOT NULL, ship INTEGER NOT NULL, total INTEGER NOT NULL, priced INTEGER NOT NULL,
  zone_charge INTEGER NOT NULL, free_from INTEGER, stock_taken INTEGER NOT NULL DEFAULT 0, courier TEXT NOT NULL DEFAULT '', admin_note TEXT NOT NULL DEFAULT ''
);
CREATE INDEX orders_created ON orders (created_at);
CREATE INDEX orders_status ON orders (status, created_at);
CREATE INDEX orders_phone ON orders (phone, created_at);
CREATE INDEX orders_trx ON orders (trx) WHERE trx <> '';
-- name and price are copied here, so old orders never change when a product does
CREATE TABLE order_items (
  id INTEGER PRIMARY KEY, order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE, product_id TEXT NOT NULL, name TEXT NOT NULL, name_bn TEXT NOT NULL DEFAULT '',
  ml INTEGER NOT NULL, price INTEGER, qty INTEGER NOT NULL CHECK (qty > 0), gift INTEGER NOT NULL DEFAULT 0, taken INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX items_order ON order_items (order_id);
CREATE TABLE order_history (id INTEGER PRIMARY KEY, order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE, at INTEGER NOT NULL, event TEXT NOT NULL);
CREATE INDEX history_order ON order_history (order_id);
CREATE TABLE sessions (token TEXT PRIMARY KEY, expires INTEGER NOT NULL, pass TEXT NOT NULL);
CREATE TABLE attempts (who TEXT NOT NULL, at INTEGER NOT NULL);
CREATE INDEX attempts_who ON attempts (who, at);
-- the first order is KH-1001
INSERT INTO sqlite_sequence (name, seq) VALUES ('orders', 1000);
