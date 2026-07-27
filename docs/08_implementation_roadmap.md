# Chapter 8: Step-by-Step Backend Implementation Roadmap

Welcome to your roadmap! This chapter is written specifically for you, Saurabh (our Backend & Database Engineer). As your mentor, I will guide you step-by-step through building our e-commerce API. 

Do not skip any steps. For each step, perform the build, check the "Common Mistakes", run the "Verification" commands, check off the files, and only then proceed to the next step.

---

## Roadmap Index
*   **[Step 1: CodeIgniter 4 Bootstrapping](#step-1-codeigniter-4-bootstrapping)**
*   **[Step 2: Database Configuration & User Migrations](#step-2-database-configuration--user-migrations)**
*   **[Step 3: Database Role & Admin Seeders](#step-3-database-role--admin-seeders)**
*   **[Step 4: Auth Filters & Token Verification Engine](#step-4-auth-filters--token-verification-engine)**
*   **[Step 5: User Registration & Login APIs](#step-5-user-registration--login-apis)**
*   **[Step 6: Product Catalog Schema & Seeders](#step-6-product-catalog-schema--seeders)**
*   **[Step 7: Product Catalog APIs](#step-7-product-catalog-apis)**
*   **[Step 8: Cart & Order checkout (Razorpay session creation)](#step-8-cart--order-checkout-razorpay-session-creation)**
*   **[Step 9: Razorpay Payment Verification & Inventory Deductions](#step-9-razorpay-payment-verification--inventory-deductions)**
*   **[Step 10: B2B Wholesale Request for Quote (RFQ) System](#step-10-b2b-wholesale-request-for-quote-rfq-system)**

---

## Step 1: CodeIgniter 4 Bootstrapping

### Goal
Bootstrap our backend project in the workspace, set up clean URLs, and configure the local environment file.

### What We Build
A fresh installation of the CodeIgniter 4 framework, standard packages configuration, and `.env` setup.

### Why We Build It
It creates the scaffolding and directory structure required to develop our API modules.

### Theory
Using **Composer** (PHP dependency manager) ensures that we grab the latest stable framework packages and can easily download vendor dependencies (like JWT or Razorpay packages) later.

### Implementation
1.  Open your terminal, navigate to the project directory, and initialize CodeIgniter 4:
    ```powershell
    composer create-project codeigniter4/appstarter backend
    ```
2.  Navigate to the `backend/` folder:
    ```powershell
    cd backend
    ```
3.  Duplicate the environment template file:
    ```powershell
    copy env .env
    ```
4.  Open `.env` and set the core configurations:
    ```env
    CI_ENVIRONMENT = development
    app.baseURL = 'http://api.hardware.local/'
    
    # Database Settings
    database.default.hostname = localhost
    database.default.database = hardware_db
    database.default.username = root
    database.default.password = 
    database.default.DBDriver = MySQLi
    database.default.DBPrefix = 
    
    # Custom JWT Secret (Write a long random string here)
    JWT_SECRET_KEY = secret_hash_key_hardware_shop_system_2026
    ```

### Common Mistakes
*   **Running CI in production mode during dev**: If `CI_ENVIRONMENT` is set to `production`, CodeIgniter will hide error logs and stack traces, making API debugging difficult. Always set it to `development` on your machine.

### Git Commit Message
`build: bootstrap CodeIgniter 4 framework and configure env`

### Files Created / Modified
*   `backend/.env`
*   `backend/composer.json`

### Verification
Run the built-in development server to verify the setup:
```powershell
php spark serve
```
Open `http://localhost:8080` in your browser. You should see the CodeIgniter 4 welcome page.

---

## Step 2: Database Configuration & User Migrations

### Goal
Initialize our database schema using versioned migration scripts instead of manual database queries.

### What We Build
Relational database tables: `users`, `roles`, `permissions`, `role_permissions`, and `admins` in MySQL.

### Why We Build It
These tables form the backbone of our Authentication and Role-Based Access Control (RBAC) layers.

### Theory
**Database Migrations** act like Git version control for database schemas. They allow multiple developers to keep their database schemas synchronized without exporting SQL dumps.

### Implementation
1.  Create a MySQL database on your XAMPP server named `hardware_db`.
2.  Generate a migration script for the User and RBAC schemas:
    ```powershell
    php spark make:migration CreateUserAndRbacTables
    ```
3.  Open the newly created migration file in `app/Database/Migrations/` and add the schema definitions:
    ```php
    <?php

    namespace App\Database\Migrations;

    use CodeIgniter\Database\Migration;

    class CreateUserAndRbacTables extends Migration
    {
        public function up()
        {
            // Roles Table
            $this->forge->addField([
                'id' => ['type' => 'INT', 'unsigned' => true, 'auto_increment' => true],
                'name' => ['type' => 'VARCHAR', 'constraint' => '50'],
                'description' => ['type' => 'VARCHAR', 'constraint' => '255', 'null' => true],
            ]);
            $this->forge->addPrimaryKey('id');
            $this->forge->createTable('roles');

            // Permissions Table
            $this->forge->addField([
                'id' => ['type' => 'INT', 'unsigned' => true, 'auto_increment' => true],
                'slug' => ['type' => 'VARCHAR', 'constraint' => '100'],
                'description' => ['type' => 'VARCHAR', 'constraint' => '255', 'null' => true],
            ]);
            $this->forge->addPrimaryKey('id');
            $this->forge->createTable('permissions');

            // Users Table
            $this->forge->addField([
                'id' => ['type' => 'INT', 'unsigned' => true, 'auto_increment' => true],
                'email' => ['type' => 'VARCHAR', 'constraint' => '255'],
                'password_hash' => ['type' => 'VARCHAR', 'constraint' => '255'],
                'user_type' => ['type' => 'ENUM', 'constraint' => ['customer', 'admin', 'manager'], 'default' => 'customer'],
                'is_active' => ['type' => 'TINYINT', 'constraint' => 1, 'default' => 1],
                'created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP',
                'updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP',
                'deleted_at' => ['type' => 'TIMESTAMP', 'null' => true],
            ]);
            $this->forge->addPrimaryKey('id');
            $this->forge->addUniqueKey('email');
            $this->forge->createTable('users');

            // Admins Table
            $this->forge->addField([
                'id' => ['type' => 'INT', 'unsigned' => true, 'auto_increment' => true],
                'user_id' => ['type' => 'INT', 'unsigned' => true],
                'role_id' => ['type' => 'INT', 'unsigned' => true],
                'first_name' => ['type' => 'VARCHAR', 'constraint' => '100'],
                'last_name' => ['type' => 'VARCHAR', 'constraint' => '100'],
                'phone' => ['type' => 'VARCHAR', 'constraint' => '20', 'null' => true],
            ]);
            $this->forge->addPrimaryKey('id');
            $this->forge->addForeignKey('user_id', 'users', 'id', 'CASCADE', 'CASCADE');
            $this->forge->addForeignKey('role_id', 'roles', 'id', 'CASCADE', 'RESTRICT');
            $this->forge->createTable('admins');
        }

        public function down()
        {
            $this->forge->dropTable('admins');
            $this->forge->dropTable('users');
            $this->forge->dropTable('permissions');
            $this->forge->dropTable('roles');
        }
    }
    ```
4.  Run the migration from your terminal:
    ```powershell
    php spark migrate
    ```

### Common Mistakes
*   **Foreign key type mismatch**: Declaring a foreign key referencing an `INT UNSIGNED` column but defining the child key as a standard signed `INT`. MySQL will throw error `150` (Foreign key constraint is incorrectly formed). Always match parent and child column constraints exactly.

### Git Commit Message
`db: create users and RBAC database migration tables`

### Files Created
*   `backend/app/Database/Migrations/xxxx_CreateUserAndRbacTables.php`

### Verification
Open **phpMyAdmin** or run a query in your database dashboard. Verify that tables `users`, `roles`, `permissions`, and `admins` have been created with the correct columns, data types, and primary/foreign keys.

---

## Step 3: Database Role & Admin Seeders

### Goal
Populate our RBAC tables with default roles, permissions, and a root admin user account.

### What We Build
A seeder script that inserts initial roles (`admin`, `manager`) and permissions (`edit_product`, `view_reports`) into the database, then hooks them to a default administrator user.

### Why We Build It
Without seeders, you would have to manually insert records using database tools on every development machine to log in.

### Theory
**Database Seeders** populate reference lookup tables with consistent, predictable static values.

### Implementation
1.  Generate a database seeder script:
    ```powershell
    php spark make:seeder AuthSeeder
    ```
2.  Open `app/Database/Seeds/AuthSeeder.php` and configure the seeder:
    ```php
    <?php

    namespace App\Database\Seeds;

    use CodeIgniter\Database\Seeder;

    class AuthSeeder extends Seeder
    {
        public function run()
        {
            // 1. Insert default roles
            $roleData = [
                ['name' => 'super_admin', 'description' => 'Full System Administrator Access'],
                ['name' => 'manager', 'description' => 'Store and Order Manager Access']
            ];
            $this->db->table('roles')->insertBatch($roleData);

            // 2. Insert default permissions
            $permissionData = [
                ['slug' => 'manage_catalog', 'description' => 'CRUD products and categories'],
                ['slug' => 'manage_orders', 'description' => 'Update order processing status'],
                ['slug' => 'view_reports', 'description' => 'View sales and financial analytics']
            ];
            $this->db->table('permissions')->insertBatch($permissionData);

            // 3. Create Root Administrator account in users table
            $userData = [
                'email' => 'admin@hardware.local',
                'password_hash' => password_hash('AdminPass321', PASSWORD_BCRYPT),
                'user_type' => 'admin',
                'is_active' => 1
            ];
            $this->db->table('users')->insert($userData);
            $userId = $this->db->insertID();

            // 4. Link admin profile metadata to user record
            $adminData = [
                'user_id' => $userId,
                'role_id' => 1, // super_admin role ID
                'first_name' => 'Root',
                'last_name' => 'Admin',
                'phone' => '9999999999'
            ];
            $this->db->table('admins')->insert($adminData);
        }
    }
    ```
3.  Execute the seeder command:
    ```powershell
    php spark db:seed AuthSeeder
    ```

### Common Mistakes
*   **Executing seeders multiple times**: If you run this seeder twice, it will attempt to re-insert unique records, resulting in SQL unique constraint violations. Always write checks (like checking if records exist first) or wipe the database using `php spark migrate:refresh` before seeding.

### Git Commit Message
`db: seed default administrative roles and super admin user`

### Files Created / Modified
*   `backend/app/Database/Seeds/AuthSeeder.php`

### Verification
Run `SELECT * FROM users` and `SELECT * FROM admins` inside your database CLI or dashboard. Confirm that the default `admin@hardware.local` record exists and that the `password_hash` column is populated with a secure bcrypt string.

---

## Step 4: Auth Filters & Token Verification Engine

### Goal
Implement third-party JWT tools and build API authentication checking filter middleware.

### What We Build
A JWT signature validation process that runs on all secure endpoint routes.

### Why We Build It
It secures our application's backend endpoints, preventing non-authenticated requests from reading or writing data.

### Theory
We use the **`firebase/php-jwt`** package, which is the industry standard library for compiling and parsing JWT tokens in PHP.

### Implementation
1.  Install the JWT dependency via Composer:
    ```powershell
    composer require firebase/php-jwt
    ```
2.  Create the authentication filter class in `app/Filters/AuthFilter.php` (copy the CORS and JWT code block detailed in [Chapter 7](file:///c:/Users/Sau/Desktop/Projects/JbbIntern/docs/07_authentication_system.md)).
3.  Register the filter in `app/Config/Filters.php`:
    *   Find the `$aliases` array and add:
        ```php
        public array $aliases = [
            // Other aliases...
            'auth' => \App\Filters\AuthFilter::class,
        ];
        ```

### Common Mistakes
*   **Mismatching JWT secret key name**: Defining the variable as `JWT_SECRET` in `.env` but attempting to access `JWT_SECRET_KEY` inside `AuthFilter.php`. Make sure env keys match exactly.

### Git Commit Message
`feat: integrate JWT library and register Auth Filter middleware`

### Files Created / Modified
*   `backend/app/Filters/AuthFilter.php`
*   `backend/app/Config/Filters.php`
*   `backend/app/composer.json`

### Verification
We will verify this filter in the next step when we define routes that require authentication.

---

## Step 5: User Registration & Login APIs

### Goal
Create registration and login REST API endpoints that return signed JWT access keys.

### What We Build
`AuthController` endpoints, validation chains, and routing rules.

### Why We Build It
This lets our frontend React client register user accounts and log in.

### Theory
During login, we look up the user by email, verify the password hash using PHP's `password_verify`, and return a JWT access token containing the user's role and ID.

### Implementation
1.  Create `app/Controllers/AuthController.php`:
    ```php
    <?php

    namespace App\Controllers;

    use CodeIgniter\RESTful\ResourceController;
    use App\Models\UserModel;
    use Firebase\JWT\JWT;

    class AuthController extends ResourceController
    {
        protected $format = 'json';

        public function register()
        {
            $rules = [
                'email' => 'required|valid_email|is_unique[users.email]',
                'password' => 'required|min_length[8]',
                'first_name' => 'required|alpha_space',
                'last_name' => 'required|alpha_space',
                'phone' => 'required|numeric|exact_length[10]'
            ];

            if (!$this->validate($rules)) {
                return $this->respond([
                    'status' => 'error',
                    'message' => 'Validation failed',
                    'errors' => $this->validator->getErrors()
                ], 422);
            }

            $db = \Config\Database::connect();
            $db->transStart();

            $userModel = new UserModel();
            $userId = $userModel->insert([
                'email' => $this->request->getVar('email'),
                'password_hash' => password_hash($this->request->getVar('password'), PASSWORD_BCRYPT),
                'user_type' => 'customer'
            ]);

            $db->table('customers')->insert([
                'user_id' => $userId,
                'first_name' => $this->request->getVar('first_name'),
                'last_name' => $this->request->getVar('last_name'),
                'phone' => $this->request->getVar('phone')
            ]);

            $db->transComplete();

            if ($db->transStatus() === false) {
                return $this->respond(['status' => 'error', 'message' => 'Registration failed'], 500);
            }

            return $this->respondCreated([
                'status' => 'success',
                'message' => 'Registration successful',
                'data' => ['user_id' => $userId]
            ]);
        }

        public function login()
        {
            $rules = [
                'email' => 'required|valid_email',
                'password' => 'required'
            ];

            if (!$this->validate($rules)) {
                return $this->respond(['status' => 'error', 'errors' => $this->validator->getErrors()], 422);
            }

            $userModel = new UserModel();
            $user = $userModel->where('email', $this->request->getVar('email'))->first();

            if (!$user || !password_verify($this->request->getVar('password'), $user['password_hash'])) {
                return $this->respond(['status' => 'error', 'message' => 'Invalid email or password'], 401);
            }

            // Fetch user role details if admin/customer
            $role = $user['user_type'];

            $key = getenv('JWT_SECRET_KEY');
            $payload = [
                'iat' => time(),
                'exp' => time() + 3600, // 1 hour token validity
                'sub' => $user['id'],
                'role' => $role
            ];

            $token = JWT::encode($payload, $key, 'HS256');

            return $this->respond([
                'status' => 'success',
                'message' => 'Login successful',
                'data' => [
                    'access_token' => $token,
                    'user' => [
                        'id' => $user['id'],
                        'email' => $user['email'],
                        'role' => $role
                    ]
                ]
            ]);
        }
    }
    ```
2.  Define routes in `app/Config/Routes.php`:
    ```php
    $routes->group('api/v1', function($routes) {
        $routes->post('auth/register', 'AuthController::register');
        $routes->post('auth/login', 'AuthController::login');
    });
    ```
3.  Create the `UserModel` model structure in `app/Models/UserModel.php`:
    ```php
    <?php

    namespace App\Models;

    use CodeIgniter\Model;

    class UserModel extends Model
    {
        protected $table = 'users';
        protected $primaryKey = 'id';
        protected $allowedFields = ['email', 'password_hash', 'user_type', 'is_active', 'deleted_at'];
        protected $useTimestamps = true;
    }
    ```

### Common Mistakes
*   **Exposing security keys in Git**: Committing your server's secret keys directly inside controller class files. Always parse secret keys from environment variables (`getenv('JWT_SECRET_KEY')`).

### Git Commit Message
`feat: implement customer registration and login APIs`

### Files Created
*   `backend/app/Controllers/AuthController.php`
*   `backend/app/Models/UserModel.php`

### Verification
1.  Launch Postman.
2.  Send a `POST` request to `http://api.hardware.local/api/v1/auth/login` containing the body parameters:
    ```json
    {
      "email": "admin@hardware.local",
      "password": "AdminPass321"
    }
    ```
3.  Verify that you receive an HTTP 200 response containing an `access_token` JWT string.

---

## Step 6: Product Catalog Schema & Seeders

### Goal
Build catalog database tables and populate them with motherboard, CPU, and GPU inventory items.

### What We Build
Database tables: `categories`, `brands`, `products`, `product_images`, and `inventory`.

### Why We Build It
Forms the data foundation required to support search query pipelines and listing pages.

### Implementation
1.  Generate migration script:
    ```powershell
    php spark make:migration CreateCatalogTables
    ```
2.  Define schemas inside your migration file (copy the SQL structure detailed in [Chapter 5, Group B](file:///c:/Users/Sau/Desktop/Projects/JbbIntern/docs/05_database_design.md)).
3.  Execute catalog migrations:
    ```powershell
    php spark migrate
    ```
4.  Create catalog seeder script:
    ```powershell
    php spark make:seeder CatalogSeeder
    ```
5.  Populate it with lookup data:
    ```php
    <?php

    namespace App\Database\Seeds;

    use CodeIgniter\Database\Seeder;

    class CatalogSeeder extends Seeder
    {
        public function run()
        {
            // Insert Categories
            $categories = [
                ['name' => 'Components', 'slug' => 'components'],
                ['name' => 'Graphics Cards', 'slug' => 'graphics-cards', 'parent_id' => 1]
            ];
            $this->db->table('categories')->insertBatch($categories);

            // Insert Brands
            $brands = [
                ['name' => 'NVIDIA', 'slug' => 'nvidia'],
                ['name' => 'ASUS', 'slug' => 'asus']
            ];
            $this->db->table('brands')->insertBatch($brands);

            // Insert Product
            $product = [
                'category_id' => 2,
                'brand_id' => 1,
                'name' => 'ASUS ROG Strix RTX 4080',
                'slug' => 'asus-rog-strix-rtx-4080',
                'sku' => 'GPU-AS-4080',
                'retail_price' => 115000.00,
                'wholesale_price' => 102000.00,
                'min_wholesale_qty' => 5
            ];
            $this->db->table('products')->insert($product);
            $productId = $this->db->insertID();

            // Insert Stock Inventory
            $this->db->table('inventory')->insert([
                'product_id' => $productId,
                'stock_qty' => 12,
                'low_stock_threshold' => 3
            ]);
        }
    }
    ```
6.  Execute the catalog seeder:
    ```powershell
    php spark db:seed CatalogSeeder
    ```

### Common Mistakes
*   **Executing child seeders before parents**: Attempting to insert a product record containing a foreign key referencing `brand_id = 1` before inserting records into the `brands` table. Seed reference tables first!

### Git Commit Message
`db: migration and catalog seeding of products and brands`

### Files Created
*   `backend/app/Database/Migrations/xxxx_CreateCatalogTables.php`
*   `backend/app/Database/Seeds/CatalogSeeder.php`

### Verification
Run `SELECT * FROM products` and confirm the `ASUS ROG Strix RTX 4080` entry is populated.

---

## Step 7: Product Catalog APIs

### Goal
Build public product catalog search APIs that support searching, pagination, sorting, and filtering.

### What We Build
`ProductController` logic and query builder conditions.

### Why We Build It
It powers the product search page, product details screen, and homepage catalog list.

### Implementation
1.  Create `app/Controllers/ProductController.php`:
    ```php
    <?php

    namespace App\Controllers;

    use CodeIgniter\RESTful\ResourceController;
    use App\Models\ProductModel;

    class ProductController extends ResourceController
    {
        protected $format = 'json';

        public function index()
        {
            $productModel = new ProductModel();

            // Read query parameters
            $search = $this->request->getVar('search');
            $category = $this->request->getVar('category');
            $brand = $this->request->getVar('brand');
            $sort = $this->request->getVar('sort');
            $limit = $this->request->getVar('limit') ?? 10;
            $page = $this->request->getVar('page') ?? 1;

            // Base query with joins
            $query = $productModel->select('products.*, categories.name as category_name, brands.name as brand_name')
                ->join('categories', 'categories.id = products.category_id')
                ->join('brands', 'brands.id = products.brand_id')
                ->where('products.deleted_at', null);

            // Filtering conditions
            if ($search) {
                $query->like('products.name', $search);
            }
            if ($category) {
                $query->where('categories.slug', $category);
            }
            if ($brand) {
                $query->where('brands.slug', $brand);
            }

            // Sorting logic
            if ($sort === 'price_asc') {
                $query->orderBy('retail_price', 'ASC');
            } elseif ($sort === 'price_desc') {
                $query->orderBy('retail_price', 'DESC');
            } else {
                $query->orderBy('products.created_at', 'DESC');
            }

            $products = $query->paginate($limit, 'default', $page);
            $pager = $query->pager;

            return $this->respond([
                'status' => 'success',
                'data' => [
                    'products' => $products,
                    'pagination' => [
                        'current_page' => (int)$page,
                        'total_pages' => $pager->getPageCount(),
                        'total_records' => $pager->getTotal()
                    ]
                ]
            ]);
        }
    }
    ```
2.  Define routes in `app/Config/Routes.php`:
    ```php
    $routes->get('api/v1/products', 'ProductController::index');
    ```
3.  Create the product model schema in `app/Models/ProductModel.php`:
    ```php
    <?php

    namespace App\Models;

    use CodeIgniter\Model;

    class ProductModel extends Model
    {
        protected $table = 'products';
        protected $primaryKey = 'id';
        protected $allowedFields = ['category_id', 'brand_id', 'name', 'slug', 'sku', 'retail_price', 'wholesale_price', 'deleted_at'];
    }
    ```

### Common Mistakes
*   **SQL injection via sorting params**: Directly embedding URL variables in order queries (`->orderBy($this->request->getVar('sort'))`). Always use an `if/else` block to validate the allowed sorting keywords to prevent SQL Injection.

### Git Commit Message
`feat: implement product search and filtered catalog APIs`

### Files Created
*   `backend/app/Controllers/ProductController.php`
*   `backend/app/Models/ProductModel.php`

### Verification
Send a `GET` request in Postman: `http://api.hardware.local/api/v1/products?search=ROG`. Verify that only the ASUS card is returned.

---

## Step 8: Cart & Order Checkout (Razorpay Session Creation)

### Goal
Implement the shopping cart structure, process shipping validations, and create a Razorpay payment order session.

### What We Build
Checkout endpoints that verify database stock levels, compute values, register orders as "Pending," and create Razorpay payment tickets.

### Why We Build It
Secures checkout steps, prevents double-selling, and connects the user's cart to our payment gateway.

### Theory
Calculations must run on the server side using values stored in our database, never using prices sent by the frontend client (which could have been modified).

### Implementation
1.  Run the Orders migration (copy the schema properties outlined in [Chapter 5, Groups C & D](file:///c:/Users/Sau/Desktop/Projects/JbbIntern/docs/05_database_design.md)).
2.  Install Razorpay library package:
    ```powershell
    composer require razorpay/razorpay
    ```
3.  Create `app/Controllers/OrderController.php`:
    ```php
    <?php

    namespace App\Controllers;

    use CodeIgniter\RESTful\ResourceController;
    use App\Models\ProductModel;
    use Razorpay\Api\Api;

    class OrderController extends ResourceController
    {
        protected $format = 'json';

        public function checkout()
        {
            $db = \Config\Database::connect();
            
            // Read items from request body
            $items = $this->request->getVar('items'); // Array of ['product_id' => X, 'qty' => Y]

            $db->transStart();

            $subtotal = 0.00;
            $orderItems = [];

            foreach ($items as $item) {
                // Fetch product with row locking
                $product = $db->table('products')
                    ->join('inventory', 'inventory.product_id = products.id')
                    ->where('products.id', $item->product_id)
                    ->getForShare() // Shared Lock for checking stock
                    ->getRow();

                if (!$product || $product->stock_qty < $item->qty) {
                    $db->transRollback();
                    return $this->respond(['status' => 'error', 'message' => "Insufficient stock for product ID: {$item->product_id}"], 400);
                }

                $itemTotal = $product->retail_price * $item->qty;
                $subtotal += $itemTotal;

                $orderItems[] = [
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'price' => $product->retail_price,
                    'quantity' => $item->qty,
                    'total' => $itemTotal
                ];
            }

            // Create pending order
            $orderNumber = 'HW-' . time() . '-' . rand(100, 999);
            $orderId = $db->table('orders')->insert([
                'customer_id' => $this->request->user->sub, // Injected by AuthFilter
                'order_number' => $orderNumber,
                'status' => 'pending',
                'subtotal' => $subtotal,
                'tax_amount' => $subtotal * 0.18, // 18% GST example
                'discount_amount' => 0.00,
                'total_amount' => $subtotal * 1.18,
                'shipping_address' => $this->request->getVar('shipping_address'),
                'billing_address' => $this->request->getVar('billing_address')
            ]);
            $orderInsertId = $db->insertID();

            // Link items
            foreach ($orderItems as $oItem) {
                $oItem['order_id'] = $orderInsertId;
                $db->table('order_items')->insert($oItem);
            }

            // Initialize Razorpay Order Session
            $keyId = getenv('RAZORPAY_KEY_ID');
            $keySecret = getenv('RAZORPAY_KEY_SECRET');
            $api = new Api($keyId, $keySecret);

            $razorpayOrder = $api->order->create([
                'receipt'         => $orderNumber,
                'amount'          => ($subtotal * 1.18) * 100, // Amount in paise/cents
                'currency'        => 'INR',
                'payment_capture' => 1
            ]);

            // Save transaction payment details
            $db->table('payments')->insert([
                'order_id' => $orderInsertId,
                'gateway_name' => 'razorpay',
                'gateway_order_id' => $razorpayOrder['id'],
                'status' => 'initiated',
                'amount' => $subtotal * 1.18
            ]);

            $db->transComplete();

            return $this->respondCreated([
                'status' => 'success',
                'message' => 'Checkout processed, checkout session created.',
                'data' => [
                    'order_id' => $orderInsertId,
                    'order_number' => $orderNumber,
                    'razorpay_order_id' => $razorpayOrder['id'],
                    'amount' => $subtotal * 1.18
                ]
            ]);
        }
    }
    ```
4.  Map route rules:
    ```php
    $routes->post('api/v1/customer/checkout', 'OrderController::checkout', ['filter' => 'auth:customer']);
    ```

### Common Mistakes
*   **Executing checkouts without transactions**: Failing to use database transactions when modifying multiple tables (like orders, payments, and order items). If the Razorpay API connection fails, the order items are saved but the payment record is missing. Always wrap these operations in a transaction block.

### Git Commit Message
`feat: implement checkout process and Razorpay order session creation`

### Files Created
*   `backend/app/Controllers/OrderController.php`

---

## Step 9: Razorpay Payment Verification & Inventory Deductions

### Goal
Receive checkout confirmations, verify signature proofs, record invoices, and deduct items from inventory.

### What We Build
API verify handlers that prevent double-selling and complete order transitions.

### Why We Build It
Secures transaction validation, preventing fraud where users modify checkout details on the client side.

### Theory
Verification requires computing a local HMAC-SHA256 signature using the Razorpay key secret and checking if it matches the signature payload returned by the browser.

### Implementation
1.  Create verification method inside `app/Controllers/OrderController.php`:
    ```php
    public function verifyPayment()
    {
        $razorpayPaymentId = $this->request->getVar('razorpay_payment_id');
        $razorpayOrderId = $this->request->getVar('razorpay_order_id');
        $razorpaySignature = $this->request->getVar('razorpay_signature');
        $orderId = $this->request->getVar('order_id');

        $keySecret = getenv('RAZORPAY_KEY_SECRET');
        
        // Re-generate signature hash
        $generatedSignature = hash_hmac(
            'sha256', 
            $razorpayOrderId . '|' . $razorpayPaymentId, 
            $keySecret
        );

        if ($generatedSignature !== $razorpaySignature) {
            return $this->respond(['status' => 'error', 'message' => 'Payment signature verification failed.'], 400);
        }

        $db = \Config\Database::connect();
        $db->transStart();

        // 1. Update order payment record status
        $db->table('payments')
            ->where('gateway_order_id', $razorpayOrderId)
            ->update(['status' => 'captured', 'gateway_payment_id' => $razorpayPaymentId]);

        // 2. Fetch order items to adjust inventory levels
        $items = $db->table('order_items')->where('order_id', $orderId)->get()->getResult();

        foreach ($items as $item) {
            // Deduct stock with pessimistic row lock
            $db->query("UPDATE inventory SET stock_qty = stock_qty - ? WHERE product_id = ?", [$item->quantity, $item->product_id]);
        }

        // 3. Mark order as Confirmed
        $db->table('orders')->where('id', $orderId)->update(['status' => 'confirmed']);

        $db->transComplete();

        return $this->respond([
            'status' => 'success',
            'message' => 'Payment verified and order finalized.'
        ]);
    }
    ```
2.  Register verification routes in `app/Config/Routes.php`:
    ```php
    $routes->post('api/v1/customer/payment/verify', 'OrderController::verifyPayment', ['filter' => 'auth:customer']);
    ```

### Common Mistakes
*   **Adjusting stock before payment verification**: Deducting inventory stock when the checkout form is submitted instead of waiting for payment validation. If the payment is rejected, the inventory is locked incorrectly.

### Git Commit Message
`feat: implement Razorpay payment verification and inventory updates`

---

## Step 10: B2B Wholesale Request for Quote (RFQ) System

### Goal
Implement B2B RFQ registration schemas and quotation submission handlers.

### What We Build
Endpoints that allow dealers to submit bulk hardware request lists and target budgets.

### Why We Build It
Handles custom B2B negotiation pricing pipelines for wholesale users.

### Implementation
1.  Run the RFQ database migrations (copy definitions detailed in [Chapter 5, Group F](file:///c:/Users/Sau/Desktop/Projects/JbbIntern/docs/05_database_design.md)).
2.  Create `app/Controllers/RfqController.php`:
    ```php
    <?php

    namespace App\Controllers;

    use CodeIgniter\RESTful\ResourceController;

    class RfqController extends ResourceController
    {
        protected $format = 'json';

        public function create()
        {
            $db = \Config\Database::connect();
            $items = $this->request->getVar('items');

            $db->transStart();

            $rfqNumber = 'RFQ-' . time() . '-' . rand(10, 99);
            $rfqId = $db->table('rfqs')->insert([
                'customer_id' => $this->request->user->sub,
                'rfq_number' => $rfqNumber,
                'status' => 'pending'
            ]);
            $rfqInsertId = $db->insertID();

            foreach ($items as $item) {
                $db->table('rfq_items')->insert([
                    'rfq_id' => $rfqInsertId,
                    'product_id' => $item->product_id,
                    'qty' => $item->qty,
                    'target_price' => $item->target_price
                ]);
            }

            $db->transComplete();

            return $this->respondCreated([
                'status' => 'success',
                'message' => 'Wholesale RFQ submitted.',
                'data' => [
                    'rfq_id' => $rfqInsertId,
                    'rfq_number' => $rfqNumber
                ]
            ]);
        }
    }
    ```
3.  Add B2B route constraints:
    ```php
    $routes->post('api/v1/customer/rfqs', 'RfqController::create', ['filter' => 'auth:customer']);
    ```

### Common Mistakes
*   **Permitting non-wholesale users to create RFQs**: Forgetting to verify user roles in the route filter. Always write check guards to verify if `is_wholesale_approved` is true before permitting access to RFQ forms.

### Git Commit Message
`feat: implement wholesale B2B RFQ creation API`

---

## 6. Learning Notes

### What You Learned
*   Executing framework setups via Composer console directives.
*   Writing, executing, and rolling back versioned schema modifications.
*   Injecting static datasets using lookup seeders.
*   Authenticating routes using custom middleware check processes.
*   Integrating external APIs like Razorpay.
*   Protecting B2B RFQ paths.

### Why It Matters
This roadmap provides step-by-step guidance to ensure backend operations are built securely and reliably.

### Interview Questions
1.  **Q**: Why are database transactions important, and how do they relate to the ACID principles?
    *   *Answer*: Transactions ensure that a set of database modifications are executed as a single unit (Atomicity). If any step fails, all operations are rolled back (Consistency and Isolation), keeping database states clean.
2.  **Q**: What is the difference between a table migration and a database seeder?
    *   *Answer*: Migrations define the structure and schema of the database tables (DDL). Seeders insert initial data records into those tables (DML).

### Mini Assignment
Add a new column `last_login_at` to the `users` table. Write the migration script, apply the migration, and write an update query inside your `login` controller methods.

### Additional Reading
*   CodeIgniter 4 CLI Command Reference Guide.
*   Razorpay API Integration Documentation (Standard Checkout integration).
