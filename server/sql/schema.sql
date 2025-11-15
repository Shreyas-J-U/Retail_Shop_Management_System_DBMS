-- schema.sql
DROP DATABASE IF EXISTS retail_shop;
CREATE DATABASE retail_shop CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE retail_shop;

-- Roles: owner, manager, staff, supplier
CREATE TABLE roles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) UNIQUE NOT NULL
);

INSERT INTO roles (name) VALUES ('owner'), ('manager'), ('staff'), ('supplier');

-- Users table (owner/manager/staff/supplier)
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role_id INT NOT NULL,
  is_active TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (role_id) REFERENCES roles(id)
);

-- staff attendance table
CREATE TABLE attendance (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  date DATE NOT NULL,
  first_login DATETIME,
  last_logout DATETIME,
  total_seconds INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY (user_id, date),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- staff_logins table: app inserts a row when staff logs in. Trigger will update attendance.
CREATE TABLE staff_logins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  login_time DATETIME NOT NULL,
  session_token VARCHAR(255),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- staff_logouts (optional) to indicate logout time -> application can insert on logout
CREATE TABLE staff_logouts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  logout_time DATETIME NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- TRIGGER: when a row is inserted into staff_logins, either create attendance row for today
-- or update first_login if not set, and update last_login/time fields. We'll set first_login if NULL.
DELIMITER //
CREATE TRIGGER trg_after_staff_login
AFTER INSERT ON staff_logins
FOR EACH ROW
BEGIN
  DECLARE today DATE;
  SET today = DATE(NEW.login_time);

  -- If attendance row for (user_id, today) doesn't exist, insert it with first_login = login_time
  IF (SELECT COUNT(*) FROM attendance WHERE user_id = NEW.user_id AND date = today) = 0 THEN
    INSERT INTO attendance (user_id, date, first_login) VALUES (NEW.user_id, today, NEW.login_time);
  ELSE
    -- If row exists and first_login is NULL, set it
    IF (SELECT first_login FROM attendance WHERE user_id = NEW.user_id AND date = today) IS NULL THEN
      UPDATE attendance SET first_login = NEW.login_time WHERE user_id = NEW.user_id AND date = today;
    END IF;
  END IF;
END;
//
DELIMITER ;

-- TRIGGER: when a logout is recorded, update last_logout and total_seconds on attendance
DELIMITER //
CREATE TRIGGER trg_after_staff_logout
AFTER INSERT ON staff_logouts
FOR EACH ROW
BEGIN
  DECLARE today DATE;
  SET today = DATE(NEW.logout_time);

  IF (SELECT COUNT(*) FROM attendance WHERE user_id = NEW.user_id AND date = today) = 0 THEN
    INSERT INTO attendance (user_id, date, last_logout, total_seconds)
    VALUES (NEW.user_id, today, NEW.logout_time, 0);
  ELSE
    UPDATE attendance
    SET last_logout = NEW.logout_time,
        total_seconds = TIMESTAMPDIFF(SECOND, first_login, NEW.logout_time)
    WHERE user_id = NEW.user_id AND date = today;
  END IF;
END;
//
DELIMITER ;




-- =========================
-- MASTER / CATALOG TABLES
-- =========================
CREATE TABLE categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) UNIQUE NOT NULL,
  description VARCHAR(255)
);

CREATE TABLE suppliers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(50),
  address VARCHAR(255)
);

CREATE TABLE customers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(50),
  address VARCHAR(255)
);

CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sku VARCHAR(80) UNIQUE NOT NULL,
  name VARCHAR(150) NOT NULL,
  category_id INT,
  supplier_id INT,
  cost_price DECIMAL(12,2) NOT NULL DEFAULT 0,
  sell_price DECIMAL(12,2) NOT NULL DEFAULT 0,
  tax_rate DECIMAL(5,2) NOT NULL DEFAULT 0, -- percent
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
  FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE SET NULL
);

CREATE TABLE inventory (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL UNIQUE,
  quantity INT NOT NULL DEFAULT 0,
  reorder_level INT NOT NULL DEFAULT 5,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

CREATE TABLE stock_movements (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  change_qty INT NOT NULL,    -- + for in, - for out
  reason VARCHAR(60) NOT NULL, -- 'purchase','sale','adjustment','return_in','return_out'
  ref_type VARCHAR(60),
  ref_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  INDEX(product_id, created_at)
);

-- =========================
-- PURCHASING
-- =========================
CREATE TABLE purchase_orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  supplier_id INT NOT NULL,
  status ENUM('draft','ordered','received','cancelled') NOT NULL DEFAULT 'draft',
  order_date DATE,
  received_date DATE,
  notes VARCHAR(255),
  created_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (supplier_id) REFERENCES suppliers(id),
  FOREIGN KEY (created_by) REFERENCES users(id)
);

CREATE TABLE purchase_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  purchase_id INT NOT NULL,
  product_id INT NOT NULL,
  qty INT NOT NULL,
  unit_cost DECIMAL(12,2) NOT NULL,
  FOREIGN KEY (purchase_id) REFERENCES purchase_orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id)
);

-- =========================
-- SALES
-- =========================
CREATE TABLE sales (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT,
  status ENUM('draft','completed','cancelled') NOT NULL DEFAULT 'draft',
  sale_date DATETIME,
  subtotal DECIMAL(12,2) NOT NULL DEFAULT 0,
  tax_total DECIMAL(12,2) NOT NULL DEFAULT 0,
  grand_total DECIMAL(12,2) NOT NULL DEFAULT 0,
  paid_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
  created_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL,
  FOREIGN KEY (created_by) REFERENCES users(id)
);

CREATE TABLE sale_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sale_id INT NOT NULL,
  product_id INT NOT NULL,
  qty INT NOT NULL,
  unit_price DECIMAL(12,2) NOT NULL,
  tax_rate DECIMAL(5,2) NOT NULL DEFAULT 0,
  FOREIGN KEY (sale_id) REFERENCES sales(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE TABLE payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sale_id INT NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  method ENUM('cash','card','upi','bank') NOT NULL DEFAULT 'cash',
  paid_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (sale_id) REFERENCES sales(id) ON DELETE CASCADE
);

-- =========================
-- RETURNS
-- =========================
CREATE TABLE returns (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sale_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  reason VARCHAR(255),
  FOREIGN KEY (sale_id) REFERENCES sales(id) ON DELETE CASCADE
);

CREATE TABLE return_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  return_id INT NOT NULL,
  product_id INT NOT NULL,
  qty INT NOT NULL,
  FOREIGN KEY (return_id) REFERENCES returns(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id)
);

-- ===========================================
-- ========== FUNCTIONS & PROCEDURES =========
-- ===========================================
USE retail_shop;

-- =====================================================
-- FUNCTION: fn_get_user_role_name
-- Returns the role name (e.g. 'owner', 'manager') for a given user_id
-- =====================================================
DELIMITER //
CREATE FUNCTION fn_get_user_role_name(p_user_id INT)
RETURNS VARCHAR(50)
DETERMINISTIC
BEGIN
  DECLARE v_role_name VARCHAR(50);
  SELECT r.name INTO v_role_name
  FROM users u
  JOIN roles r ON u.role_id = r.id
  WHERE u.id = p_user_id
  LIMIT 1;
  RETURN v_role_name;
END;
//
DELIMITER ;


-- =====================================================
-- FUNCTION: fn_calculate_stock
-- Returns the current stock quantity of a product
-- =====================================================
DELIMITER //
CREATE FUNCTION fn_calculate_stock(p_product_id INT)
RETURNS INT
DETERMINISTIC
BEGIN
  DECLARE v_stock INT;
  SELECT COALESCE(SUM(change_qty), 0) INTO v_stock
  FROM stock_movements
  WHERE product_id = p_product_id;
  RETURN v_stock;
END;
//
DELIMITER ;


-- =====================================================
-- PROCEDURE: sp_add_product
-- Adds a new product and automatically initializes inventory (handled by trigger)
-- =====================================================
DELIMITER //
CREATE PROCEDURE sp_add_product (
  IN p_sku VARCHAR(80),
  IN p_name VARCHAR(150),
  IN p_category_id INT,
  IN p_supplier_id INT,
  IN p_cost_price DECIMAL(12,2),
  IN p_sell_price DECIMAL(12,2),
  IN p_tax_rate DECIMAL(5,2)
)
BEGIN
  INSERT INTO products (sku, name, category_id, supplier_id, cost_price, sell_price, tax_rate)
  VALUES (p_sku, p_name, p_category_id, p_supplier_id, p_cost_price, p_sell_price, p_tax_rate);
END;
//
DELIMITER ;


-- =====================================================
-- PROCEDURE: sp_record_purchase
-- Creates a purchase order and its items, then logs stock movements
-- =====================================================
DELIMITER //
CREATE PROCEDURE sp_record_purchase (
  IN p_supplier_id INT,
  IN p_created_by INT,
  IN p_order_date DATE,
  IN p_notes VARCHAR(255)
)
BEGIN
  DECLARE v_purchase_id INT;

  -- Create the purchase order
  INSERT INTO purchase_orders (supplier_id, status, order_date, created_by, notes)
  VALUES (p_supplier_id, 'ordered', p_order_date, p_created_by, p_notes);

  SET v_purchase_id = LAST_INSERT_ID();

  SELECT v_purchase_id AS purchase_order_id;
END;
//
DELIMITER ;


-- =====================================================
-- PROCEDURE: sp_add_purchase_item
-- Adds a purchase item and updates stock immediately
-- =====================================================
DELIMITER //
CREATE PROCEDURE sp_add_purchase_item (
  IN p_purchase_id INT,
  IN p_product_id INT,
  IN p_qty INT,
  IN p_unit_cost DECIMAL(12,2)
)
BEGIN
  DECLARE v_item_id INT;

  INSERT INTO purchase_items (purchase_id, product_id, qty, unit_cost)
  VALUES (p_purchase_id, p_product_id, p_qty, p_unit_cost);

  SET v_item_id = LAST_INSERT_ID();

  -- Log stock movement manually (in addition to trigger safety)
  INSERT INTO stock_movements (product_id, change_qty, reason, ref_type, ref_id)
  VALUES (p_product_id, p_qty, 'purchase', 'purchase_items', v_item_id);

  -- Update inventory quantity
  UPDATE inventory
  SET quantity = quantity + p_qty
  WHERE product_id = p_product_id;
END;
//
DELIMITER ;


-- =====================================================
-- PROCEDURE: sp_record_sale
-- Creates a sale and inserts items, updates stock and totals
-- =====================================================
DELIMITER //
CREATE PROCEDURE sp_record_sale (
  IN p_customer_id INT,
  IN p_created_by INT,
  IN p_sale_date DATETIME,
  IN p_items JSON -- [{"product_id":1, "qty":2, "unit_price":100.00, "tax_rate":5.00}, ...]
)
BEGIN
  DECLARE v_sale_id INT;
  DECLARE v_subtotal DECIMAL(12,2) DEFAULT 0;
  DECLARE v_tax_total DECIMAL(12,2) DEFAULT 0;
  DECLARE v_grand_total DECIMAL(12,2) DEFAULT 0;
  DECLARE v_idx INT DEFAULT 0;
  DECLARE v_count INT DEFAULT JSON_LENGTH(p_items);

  -- Create sale
  INSERT INTO sales (customer_id, status, sale_date, created_by)
  VALUES (p_customer_id, 'completed', p_sale_date, p_created_by);

  SET v_sale_id = LAST_INSERT_ID();

  -- Loop through JSON array
  WHILE v_idx < v_count DO
    SET @product_id = JSON_EXTRACT(p_items, CONCAT('$[', v_idx, '].product_id'));
    SET @qty = JSON_EXTRACT(p_items, CONCAT('$[', v_idx, '].qty'));
    SET @unit_price = JSON_EXTRACT(p_items, CONCAT('$[', v_idx, '].unit_price'));
    SET @tax_rate = JSON_EXTRACT(p_items, CONCAT('$[', v_idx, '].tax_rate'));

    INSERT INTO sale_items (sale_id, product_id, qty, unit_price, tax_rate)
    VALUES (v_sale_id, @product_id, @qty, @unit_price, @tax_rate);

    -- Update totals
    SET v_subtotal = v_subtotal + (@unit_price * @qty);
    SET v_tax_total = v_tax_total + ((@unit_price * @qty) * (@tax_rate / 100));
    SET v_grand_total = v_subtotal + v_tax_total;

    -- Decrease stock
    UPDATE inventory
    SET quantity = quantity - @qty
    WHERE product_id = @product_id;

    INSERT INTO stock_movements (product_id, change_qty, reason, ref_type, ref_id)
    VALUES (@product_id, -@qty, 'sale', 'sales', v_sale_id);

    SET v_idx = v_idx + 1;
  END WHILE;

  -- Update sale totals
  UPDATE sales
  SET subtotal = v_subtotal,
      tax_total = v_tax_total,
      grand_total = v_grand_total,
      paid_amount = v_grand_total
  WHERE id = v_sale_id;

  SELECT v_sale_id AS sale_id, v_grand_total AS total_amount;
END;
//
DELIMITER ;


-- =====================================================
-- PROCEDURE: sp_generate_attendance_summary
-- Returns total hours worked for a given user and date range
-- =====================================================
DELIMITER //
CREATE PROCEDURE sp_generate_attendance_summary (
  IN p_user_id INT,
  IN p_start DATE,
  IN p_end DATE
)
BEGIN
  SELECT 
    u.name AS employee_name,
    a.date,
    a.first_login,
    a.last_logout,
    SEC_TO_TIME(a.total_seconds) AS total_time
  FROM attendance a
  JOIN users u ON u.id = a.user_id
  WHERE a.user_id = p_user_id
    AND a.date BETWEEN p_start AND p_end
  ORDER BY a.date ASC;
END;
//
DELIMITER ;


-- =====================================================
-- PROCEDURE: sp_adjust_inventory
-- Manually adjusts product stock quantity (positive or negative)
-- =====================================================
DELIMITER //
CREATE PROCEDURE sp_adjust_inventory (
  IN p_product_id INT,
  IN p_change_qty INT,
  IN p_reason VARCHAR(60)
)
BEGIN
  UPDATE inventory
  SET quantity = quantity + p_change_qty
  WHERE product_id = p_product_id;

  INSERT INTO stock_movements (product_id, change_qty, reason, ref_type, ref_id)
  VALUES (p_product_id, p_change_qty, p_reason, 'manual', NULL);
END;
//
DELIMITER ;



-- List all triggers
SHOW TRIGGERS FROM retail_shop;

-- List all stored procedures
SHOW PROCEDURE STATUS WHERE Db = 'retail_shop';

-- List all stored functions
SHOW FUNCTION STATUS WHERE Db = 'retail_shop';

-- Or more details for a specific procedure/function
SHOW CREATE PROCEDURE sp_record_sale;
SHOW CREATE FUNCTION fn_calculate_stock;


-- ===========================================
-- ========== END OF FUNCTIONS/PROCS =========
-- ===========================================


-- =========================
-- REPORT / VIEWS (optional, can also do via API queries)
-- =========================
CREATE VIEW v_low_stock AS
SELECT p.id AS product_id, p.sku, p.name, i.quantity, i.reorder_level
FROM products p
JOIN inventory i ON i.product_id = p.id
WHERE i.quantity <= i.reorder_level;

-- Seed some basic categories/suppliers/customers (optional)
INSERT INTO categories(name) VALUES ('General') ON DUPLICATE KEY UPDATE name=name;
INSERT INTO suppliers(name,email) VALUES ('Default Supplier','supplier@example.com')
  ON DUPLICATE KEY UPDATE name=name;
INSERT INTO customers(name,email) VALUES ('Walk-in Customer','walkin@example.com')
  ON DUPLICATE KEY UPDATE name=name;


-- Auto-create inventory row when a new product is added
DELIMITER //
CREATE TRIGGER trg_after_product_insert
AFTER INSERT ON products
FOR EACH ROW
BEGIN
  INSERT INTO inventory (product_id, quantity, reorder_level)
  VALUES (NEW.id, 0, 5);
END;
//
DELIMITER ;

-- Auto-log stock movement when purchase is received
DELIMITER //
CREATE TRIGGER trg_after_purchase_item_insert
AFTER INSERT ON purchase_items
FOR EACH ROW
BEGIN
  INSERT INTO stock_movements (product_id, change_qty, reason, ref_type, ref_id)
  VALUES (NEW.product_id, NEW.quantity, 'purchase', 'purchase_orders', NEW.id);
END;
//
DELIMITER ;


-- Sample owner user insertion (you should replace password_hash)
-- We'll create password in backend; for now leave an example placeholder.
DELETE FROM users WHERE email = 'uexample@gmail.com';

INSERT INTO users (name, email, password_hash, role_id)
SELECT 'Owner Admin', 'uexample@gmail.com', '$2b$12$0pc80diBKAI5eG.lXEsaYesABshPDe0.OAGc17qixqKn853sPLBJ6', id
FROM roles
WHERE name = 'owner';

