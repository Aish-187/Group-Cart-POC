-- Users (role: USER, STORE_MANAGER, DELIVERY_PARTNER). Address is required for USER only.
INSERT INTO app_user (id, username, password, full_name, address, role) VALUES (1, 'alice', 'password123', 'Alice Johnson', '12 Baker Street, Bengaluru 560001', 'USER');
INSERT INTO app_user (id, username, password, full_name, address, role) VALUES (2, 'bob', 'password123', 'Bob Smith', '48 MG Road, Bengaluru 560025', 'USER');
INSERT INTO app_user (id, username, password, full_name, address, role) VALUES (3, 'carol', 'password123', 'Carol White', '7 Church Street, Bengaluru 560001', 'USER');
INSERT INTO app_user (id, username, password, full_name, address, role) VALUES (4, 'manager', 'password123', 'Store Manager', NULL, 'STORE_MANAGER');
INSERT INTO app_user (id, username, password, full_name, address, role) VALUES (5, 'delivery1', 'password123', 'Ravi Kumar', NULL, 'DELIVERY_PARTNER');
INSERT INTO app_user (id, username, password, full_name, address, role) VALUES (6, 'delivery2', 'password123', 'Suresh Patel', NULL, 'DELIVERY_PARTNER');

INSERT INTO retail_item (id, item_name, category, price, available_quantity) VALUES (1, 'Rice', 'Grocery', 55.00, 100);
INSERT INTO retail_item (id, item_name, category, price, available_quantity) VALUES (2, 'Milk', 'Dairy', 28.00, 80);
INSERT INTO retail_item (id, item_name, category, price, available_quantity) VALUES (3, 'Bread', 'Bakery', 35.00, 60);
INSERT INTO retail_item (id, item_name, category, price, available_quantity) VALUES (4, 'Eggs', 'Dairy', 72.00, 50);
INSERT INTO retail_item (id, item_name, category, price, available_quantity) VALUES (5, 'Shampoo', 'Personal Care', 120.00, 40);
INSERT INTO retail_item (id, item_name, category, price, available_quantity) VALUES (6, 'Soap', 'Personal Care', 45.00, 90);
INSERT INTO retail_item (id, item_name, category, price, available_quantity) VALUES (7, 'Detergent', 'Household', 95.00, 70);
INSERT INTO retail_item (id, item_name, category, price, available_quantity) VALUES (8, 'Biscuits', 'Snacks', 30.00, 120);
INSERT INTO retail_item (id, item_name, category, price, available_quantity) VALUES (9, 'Chips', 'Snacks', 25.00, 100);
INSERT INTO retail_item (id, item_name, category, price, available_quantity) VALUES (10, 'Water Bottle', 'Beverages', 20.00, 200);
INSERT INTO retail_item (id, item_name, category, price, available_quantity) VALUES (11, 'Toothpaste', 'Personal Care', 85.00, 60);
INSERT INTO retail_item (id, item_name, category, price, available_quantity) VALUES (12, 'Tissue Paper', 'Household', 50.00, 80);

-- Reset identity sequences to avoid conflicts with manually-inserted IDs
ALTER TABLE app_user ALTER COLUMN id RESTART WITH 100;
ALTER TABLE retail_item ALTER COLUMN id RESTART WITH 100;
