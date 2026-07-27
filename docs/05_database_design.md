# Chapter 5: Relational Database Design

Welcome back! In this chapter, we design the heart of our computer hardware e-commerce application: the **Relational Database**. 

As your mentor, let me make this clear: **a bad database design will kill your project**. If you write bad PHP code, you can easily refactor it in a few hours. But if you design a bad database schema, deploy it, and populate it with millions of customer records, refactoring it later is like trying to change the tires on a car while driving 100 mph. 

Let's do this correctly by applying relational normalization rules and indexing patterns.

---

## 1. Entity-Relationship Diagram (ERD)

The database schema connects users, products, categories, orders, payments, inventories, and wholesale RFQs. Here is the relational overview:

```mermaid
erDiagram
    users ||--o{ customers : "is a"
    users ||--o{ admins : "is a"
    admins }o--|| roles : "has role"
    roles ||--o{ role_permissions : "defines"
    permissions ||--o{ role_permissions : "assigned"
    
    categories ||--o{ products : "contains"
    categories ||--o{ categories : "parent category"
    brands ||--o{ products : "manufactures"
    products ||--o{ product_images : "has"
    products ||--|| inventory : "tracks"
    
    customers ||--o{ addresses : "has"
    customers ||--o{ orders : "places"
    customers ||--o{ reviews : "writes"
    customers ||--o{ wishlist : "wants"
    customers ||--o{ cart : "stores"
    
    orders ||--o{ order_items : "contains"
    products ||--o{ order_items : "purchased"
    orders ||--|| payments : "settles"
    payments ||--o{ transactions : "records"
    
    customers ||--o{ wholesale_enquiries : "submits"
    customers ||--o{ rfqs : "creates"
    rfqs ||--o{ rfq_items : "requests"
    products ||--o{ rfq_items : "quoted"
```

---

## 2. Relational Database Normalization

Normalization is the process of organizing database fields and tables to minimize redundancy and dependency. Let's trace how we achieve **Third Normal Form (3NF)**:

*   **First Normal Form (1NF) - Atomicity**: Every cell must contain a single, atomic value. No lists or comma-separated values inside columns.
    *   *Bad*: Storing multiple product IDs in a single order row: `products_list = "15,22,48"`.
    *   *Solution*: Create a separate `order_items` table where each ordered item gets its own distinct row.
*   **Second Normal Form (2NF) - Single-Theme tables**: Must be in 1NF, and all non-key columns must fully depend on the primary key.
    *   *Bad*: In the `products` table, storing `brand_name` and `brand_support_email`. The support email depends on the *brand*, not the *product*. If you have 500 ASUS motherboards, you will repeat ASUS's email 500 times.
    *   *Solution*: Move brands into a separate `brands` table and link them via a foreign key (`brand_id`).
*   **Third Normal Form (3NF) - No Transitive Dependencies**: Must be in 2NF, and non-key columns must not depend on other non-key columns.
    *   *Bad*: In the `orders` table, storing `customer_name` and `customer_phone`. These depend on the `customer_id`, not the `order_id` directly.
    *   *Solution*: Keep only `customer_id` in `orders`. If you need the customer details, run an SQL `JOIN` query on the `customers` table.

---

## 3. Database Architecture & Constraint Standards

### Storage Engine: InnoDB
We strictly use the **InnoDB** storage engine for MySQL, never MyISAM.
*   *Why InnoDB?* It supports **Transactions** (ACID compliant) and **Foreign Key constraints**. If a server crashes halfway through an order placement, InnoDB rolls back the database state so we don't end up with an order record that has no payment record.

### Money Storage Data Type: `DECIMAL`
*   **Beginner Mistake**: Storing prices as `FLOAT` or `DOUBLE`. Floating-point numbers are stored as approximations. Over millions of checkout records, rounding errors will occur (e.g., `$9.99` becomes `$9.989999`), messing up your accounting books.
*   **Best Practice**: Always store money as `DECIMAL(12, 2)` (supporting up to `9,999,999,999.99` with exactly 2 decimal places) or store values in **cents/paise** as an `INT`. We will use `DECIMAL(12, 2)`.

### Soft Deletes vs Hard Deletes
If an admin deletes a product, we cannot run `DELETE FROM products WHERE id = 5`, because if customers have already purchased that product, deleting it will break the foreign keys in the `order_items` table (or set them to NULL, losing historical invoice data).
*   *Solution*: We implement **Soft Deletes**. We add a nullable column `deleted_at (TIMESTAMP)`. When an admin deletes a product, we set `deleted_at = NOW()`. Our query models will automatically filter queries to only load items where `deleted_at IS NULL`.

---

## 4. Complete Relational Schema Table Definitions

Let's specify every table needed in our database.

### Group A: Authentication & RBAC

#### 1. Table: `users`
Tracks both retail and wholesale users.
```sql
CREATE TABLE users (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    user_type ENUM('customer', 'admin', 'manager') NOT NULL DEFAULT 'customer',
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```
*   *Index*: `email` (Unique index for fast login query).

#### 2. Table: `admins`
System administrator meta details.
```sql
CREATE TABLE admins (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    role_id INT UNSIGNED NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (role_id) REFERENCES roles(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

#### 3. Table: `roles`
Defines ACL role names (e.g., Super Admin, Store Manager).
```sql
CREATE TABLE roles (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    description VARCHAR(255) NULL
) ENGINE=InnoDB;
```

#### 4. Table: `permissions`
Individual authorization controls (e.g., `edit_product`, `view_reports`).
```sql
CREATE TABLE permissions (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    slug VARCHAR(100) NOT NULL UNIQUE,
    description VARCHAR(255) NULL
) ENGINE=InnoDB;
```

#### 5. Table: `role_permissions`
Many-to-Many link mapping permissions to roles.
```sql
CREATE TABLE role_permissions (
    role_id INT UNSIGNED NOT NULL,
    permission_id INT UNSIGNED NOT NULL,
    PRIMARY KEY (role_id, permission_id),
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
    FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
) ENGINE=InnoDB;
```

---

### Group B: Product Catalog & Inventory

#### 6. Table: `categories`
Handles categories and subcategories using a self-referencing relationship.
```sql
CREATE TABLE categories (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    parent_id INT UNSIGNED NULL DEFAULT NULL,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) NOT NULL UNIQUE,
    description TEXT NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE SET NULL
) ENGINE=InnoDB;
```
*   *Index*: `slug` (Unique index for URL lookup).

#### 7. Table: `brands`
Hardware manufactures (e.g., Intel, MSI, Corsair).
```sql
CREATE TABLE brands (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) NOT NULL UNIQUE,
    logo_path VARCHAR(255) NULL,
    description TEXT NULL
) ENGINE=InnoDB;
```

#### 8. Table: `products`
The core hardware catalog items.
```sql
CREATE TABLE products (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    category_id INT UNSIGNED NOT NULL,
    brand_id INT UNSIGNED NOT NULL,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    sku VARCHAR(100) NOT NULL UNIQUE,
    short_description TEXT NULL,
    description LONGTEXT NULL,
    retail_price DECIMAL(12,2) NOT NULL,
    wholesale_price DECIMAL(12,2) NOT NULL,
    min_wholesale_qty INT UNSIGNED NOT NULL DEFAULT 10,
    weight_grams INT UNSIGNED NOT NULL DEFAULT 0,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL DEFAULT NULL,
    FOREIGN KEY (category_id) REFERENCES categories(id),
    FOREIGN KEY (brand_id) REFERENCES brands(id)
) ENGINE=InnoDB;
```
*   *Indexes*: `sku` (Unique), `slug` (Unique), `retail_price`, `deleted_at`.

#### 9. Table: `product_images`
Multiple secondary images for each product component.
```sql
CREATE TABLE product_images (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    product_id INT UNSIGNED NOT NULL,
    image_path VARCHAR(255) NOT NULL,
    is_primary TINYINT(1) NOT NULL DEFAULT 0,
    sort_order INT NOT NULL DEFAULT 0,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;
```

#### 10. Table: `inventory`
Tracks physical quantity of stock.
```sql
CREATE TABLE inventory (
    product_id INT UNSIGNED PRIMARY KEY,
    stock_qty INT NOT NULL DEFAULT 0,
    low_stock_threshold INT NOT NULL DEFAULT 5,
    location_bin VARCHAR(50) NULL,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;
```

---

### Group C: Customers & Invoicing (Orders)

#### 11. Table: `customers`
Customer meta profile.
```sql
CREATE TABLE customers (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    gstin VARCHAR(15) NULL, -- For Wholesale tax deductions
    company_name VARCHAR(150) NULL,
    is_wholesale_approved TINYINT(1) NOT NULL DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;
```
*   *Index*: `user_id` (Unique).

#### 12. Table: `addresses`
Shipping and Billing locations.
```sql
CREATE TABLE addresses (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    customer_id INT UNSIGNED NOT NULL,
    address_type ENUM('shipping', 'billing') NOT NULL DEFAULT 'shipping',
    street_address TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    postal_code VARCHAR(10) NOT NULL,
    country VARCHAR(100) NOT NULL DEFAULT 'India',
    is_default TINYINT(1) NOT NULL DEFAULT 0,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
) ENGINE=InnoDB;
```

#### 13. Table: `orders`
The transaction header records.
```sql
CREATE TABLE orders (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    customer_id INT UNSIGNED NOT NULL,
    order_number VARCHAR(100) NOT NULL UNIQUE, -- e.g., HW-2026-0001
    status ENUM('pending', 'confirmed', 'shipped', 'delivered', 'cancelled') NOT NULL DEFAULT 'pending',
    subtotal DECIMAL(12,2) NOT NULL,
    tax_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    discount_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    total_amount DECIMAL(12,2) NOT NULL,
    shipping_address TEXT NOT NULL,
    billing_address TEXT NOT NULL,
    tracking_number VARCHAR(100) NULL,
    notes TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id)
) ENGINE=InnoDB;
```
*   *Index*: `order_number` (Unique), `status`, `created_at`.

#### 14. Table: `order_items`
Relational line items inside each invoice.
```sql
CREATE TABLE order_items (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    order_id INT UNSIGNED NOT NULL,
    product_id INT UNSIGNED NOT NULL,
    product_name VARCHAR(255) NOT NULL, -- Stored explicitly in case product name changes later
    price DECIMAL(12,2) NOT NULL,
    quantity INT UNSIGNED NOT NULL,
    total DECIMAL(12,2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id)
) ENGINE=InnoDB;
```

---

### Group D: Payments & Transactions

#### 15. Table: `payments`
Main checkout gateway sessions.
```sql
CREATE TABLE payments (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    order_id INT UNSIGNED NOT NULL,
    gateway_name ENUM('razorpay', 'phonepe', 'payu', 'cashfree', 'cod') NOT NULL,
    gateway_order_id VARCHAR(255) NULL, -- Razorpay Order ID
    gateway_payment_id VARCHAR(255) NULL, -- Razorpay Payment ID
    status ENUM('initiated', 'authorized', 'captured', 'failed', 'refunded') NOT NULL DEFAULT 'initiated',
    amount DECIMAL(12,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
) ENGINE=InnoDB;
```

#### 16. Table: `transactions`
Double-entry accounting log.
```sql
CREATE TABLE transactions (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    payment_id INT UNSIGNED NOT NULL,
    transaction_reference VARCHAR(255) NOT NULL UNIQUE,
    raw_response JSON NULL, -- Audit trail of gateway hook
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (payment_id) REFERENCES payments(id)
) ENGINE=InnoDB;
```

---

### Group E: Shopping Cart, Marketing & Reviews

#### 17. Table: `cart`
Shopping cart database storage (for persistent items across logins).
```sql
CREATE TABLE cart (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    customer_id INT UNSIGNED NOT NULL,
    product_id INT UNSIGNED NOT NULL,
    quantity INT UNSIGNED NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;
```

#### 18. Table: `wishlist`
Products flagged for purchase later.
```sql
CREATE TABLE wishlist (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    customer_id INT UNSIGNED NOT NULL,
    product_id INT UNSIGNED NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;
```

#### 19. Table: `coupons`
Promo code mechanics.
```sql
CREATE TABLE coupons (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    discount_type ENUM('fixed', 'percentage') NOT NULL,
    discount_value DECIMAL(12,2) NOT NULL,
    min_spend DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    max_discount DECIMAL(12,2) NULL, -- Caps percentage cuts
    start_date DATE NOT NULL,
    expiry_date DATE NOT NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB;
```

#### 20. Table: `reviews`
Verified buyer feedback.
```sql
CREATE TABLE reviews (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    customer_id INT UNSIGNED NOT NULL,
    product_id INT UNSIGNED NOT NULL,
    rating TINYINT UNSIGNED NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT NULL,
    is_approved TINYINT(1) NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;
```

---

### Group F: Wholesale (B2B) Operations

#### 21. Table: `wholesale_enquiries`
General sales consultation submissions.
```sql
CREATE TABLE wholesale_enquiries (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    company_name VARCHAR(150) NOT NULL,
    contact_name VARCHAR(150) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    message TEXT NOT NULL,
    gstin VARCHAR(15) NOT NULL,
    status ENUM('pending', 'contacted', 'closed') NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
```

#### 22. Table: `dealer_registrations`
Dealer documentation review logs.
```sql
CREATE TABLE dealer_registrations (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    customer_id INT UNSIGNED NOT NULL,
    business_license_no VARCHAR(100) NOT NULL,
    tax_doc_path VARCHAR(255) NOT NULL, -- Path to uploaded verification PDF
    status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
    remarks TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
) ENGINE=InnoDB;
```

#### 23. Table: `rfqs` (Request For Quotes)
Wholesalers custom quote cart.
```sql
CREATE TABLE rfqs (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    customer_id INT UNSIGNED NOT NULL,
    rfq_number VARCHAR(100) NOT NULL UNIQUE,
    status ENUM('pending', 'reviewed', 'quoted', 'accepted', 'expired') NOT NULL DEFAULT 'pending',
    valid_until DATE NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id)
) ENGINE=InnoDB;
```

#### 24. Table: `rfq_items`
Hardware lines requested inside the RFQ.
```sql
CREATE TABLE rfq_items (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    rfq_id INT UNSIGNED NOT NULL,
    product_id INT UNSIGNED NOT NULL,
    qty INT UNSIGNED NOT NULL,
    target_price DECIMAL(12,2) NULL, -- Customer target budget
    quoted_unit_price DECIMAL(12,2) NULL, -- Updated manually by Admin
    FOREIGN KEY (rfq_id) REFERENCES rfqs(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id)
) ENGINE=InnoDB;
```

---

### Group G: Audit, Activity & Settings

#### 25. Table: `activity_logs`
Tracks modifications made by admins.
```sql
CREATE TABLE activity_logs (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    action VARCHAR(255) NOT NULL, -- e.g., "Updated graphics card stock"
    ip_address VARCHAR(45) NOT NULL, -- Supports IPv6
    user_agent VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;
```

#### 26. Table: `settings`
System-wide global configs (store email, discount thresholds).
```sql
CREATE TABLE settings (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    config_key VARCHAR(100) NOT NULL UNIQUE,
    config_value TEXT NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;
```

#### 27. Table: `newsletters`
Email subscription list.
```sql
CREATE TABLE newsletters (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
```

#### 28. Table: `contact_messages`
Standard website contact form logs.
```sql
CREATE TABLE contact_messages (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NULL,
    subject VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    is_resolved TINYINT(1) NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
```

---

## 5. Architectural Mentoring: DB Indexes & Performance Tuning

Junior developers frequently run into performance problems because they don't understand index selection.

### What is an Index?
Think of a database table as a physical book. If you want to find chapter 5, and the book has no index, you must flip page-by-page from the front (this is called a **Table Scan** or `ALL` query in MySQL). If the book has an index at the end, you look up the page number instantly (this is an **Index Lookup**).

### Rules for placing Indexes in our MySQL Schema:
1.  **Foreign Keys**: MySQL requires indexing foreign keys to accelerate join operations. In InnoDB, index creations on foreign keys are handled automatically when declaring relationships, but it is best to confirm it.
2.  **Search Criteria**: Columns that appear in your SQL `WHERE` clauses frequently must have indexes.
    *   Example: Product searches will look up by slug: `SELECT * FROM products WHERE slug = 'nvidia-rtx-580'`. Therefore, `slug` has a unique index.
    *   Example: Sorting by price: `SELECT * FROM products ORDER BY retail_price ASC`. We place an index on `retail_price` to avoid slow filesort operations.
3.  **The Danger of Over-Indexing**: Indexes speed up `SELECT` queries, but they slow down `INSERT`, `UPDATE`, and `DELETE` commands. That's because every time you insert a new motherboard, MySQL must write to the product table *and* recalculate all index structures. Only index fields that are read frequently.

---

## 6. Learning Notes

### What You Learned
*   Drawing clean B2C and B2B ER diagrams.
*   Achieving database normalizations up to 3NF.
*   Avoiding float rounding errors by using MySQL `DECIMAL` data types.
*   The difference between database Hard Deletes and Soft Deletes.
*   The trade-offs of applying database indexes.

### Why It Matters
This database schema is the contract between Saurabh (API Developer) and the MySQL Engine. Getting it right ensures Aditya (Admin Panel) has tables for audits (`activity_logs`), and Shreyash (Client Website) can display product ratings by averaging columns in the `reviews` table.

### Interview Questions
1.  **Q**: What is the difference between primary keys and unique keys?
    *   *Answer*: A primary key uniquely identifies each record in a table, is highly indexed, and cannot contain `NULL` values. A unique key restricts all values in a column from duplicates, but can accept `NULL` values. A table can have only one primary key, but multiple unique keys.
2.  **Q**: What are "Cascading Deletes" in foreign keys, and when are they safe to use?
    *   *Answer*: `ON DELETE CASCADE` means if a row in a parent table is deleted, all matching rows in child tables are deleted automatically. It is safe for dependent relationships (e.g., if you delete a product, you should cascade-delete its `product_images`). It is dangerous for financial historical records (e.g., if you delete a customer, you should *never* delete their past `orders`).

### Mini Assignment
Write out the SQL query using `JOIN` that selects the product name, brand name, and parent category name for all products priced under 10,000.

### Additional Reading
*   *SQL Antipatterns: Avoiding the Pitfalls of Database Programming* by Bill Karwin.
*   MySQL Reference Manual on InnoDB Locking and Transaction Models.
