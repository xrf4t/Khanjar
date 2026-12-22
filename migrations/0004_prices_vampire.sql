-- Confirmed prices, and Vampire Blood unavailable until a real photo exists. Safe to run more than once.
UPDATE sizes SET price = 850 WHERE ml = 30 AND product_id IN (SELECT id FROM products WHERE type = 'perfume');
UPDATE sizes SET price = 1350 WHERE ml = 50 AND product_id IN (SELECT id FROM products WHERE type = 'perfume');
UPDATE sizes SET price = 1850 WHERE ml = 100 AND product_id IN (SELECT id FROM products WHERE type = 'perfume');
UPDATE sizes SET price = 350 WHERE ml = 6 AND product_id IN (SELECT id FROM products WHERE type = 'attar');
UPDATE products SET out = 1 WHERE id = 'vampire-blood';
