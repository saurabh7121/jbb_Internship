# Chapter 3: Folder Structure Reference

Hey there! In this chapter, we are looking at our codebase's geography. A messy folder structure is a developer's worst nightmare. When a project grows, finding a file should take two seconds, not ten minutes of searching. 

We will structure our project as a **Monorepo-Style Workspace** (or two distinct top-level directories: `frontend/` and `backend/`). This keeps our source control organized. Let's inspect the layout.

---

## 1. Project Directory Overview

At the root of our workspace (`c:\Users\Sau\Desktop\Projects\JbbIntern`), we organize files as follows:

```
JbbIntern/
│
├── backend/               # CodeIgniter 4 API Backend
├── frontend/              # React.js Customer Website
├── admin/                 # React.js Admin Panel CMS (Separate dashboard project)
└── docs/                  # Project documentation & design files (this folder!)
```

Let's break down each of these directories in detail.

---

## 2. Backend Folder Structure (CodeIgniter 4)

CodeIgniter 4 follows a structured directory layout that separates public assets from system and application logic. We will write our code inside the `app/` folder.

```
backend/
├── app/                   # Core application logic
│   ├── Config/            # Configuration files (Database, Routes, Filters)
│   ├── Controllers/       # API Controllers (Handles HTTP Requests/Responses)
│   │   ├── BaseController.php
│   │   ├── AuthController.php
│   │   ├── ProductController.php
│   │   └── OrderController.php
│   ├── Database/          # Database migrations & seed data
│   │   ├── Migrations/    # Schema change scripts (versioned)
│   │   └── Seeds/         # Initial database data seeders
│   ├── Filters/           # Middleware (Auth filters, CORS, Rate limits)
│   │   ├── AuthFilter.php
│   │   └── CorsFilter.php
│   ├── Models/            # Database queries & validation rules
│   │   ├── UserModel.php
│   │   ├── ProductModel.php
│   │   └── OrderModel.php
│   ├── Services/          # Domain Business Logic (Payment calculations, RFQs)
│   │   └── RazorpayService.php
│   └── Views/             # (Unused in REST APIs - return JSON directly instead)
│
├── public/                # Public access root (index.php lives here)
│   ├── .htaccess          # Apache redirection rules for clean URLs
│   ├── index.php          # Backend bootstrap entry point
│   └── uploads/           # Physical uploaded files (Assets, images)
│       └── products/      # Uploaded graphics cards, RAM, etc.
│
├── writable/              # Temp files, system logs, session cache (chmod 777)
│   ├── debugbar/
│   ├── logs/              # Daily PHP application logs
│   └── session/
│
├── .env                   # Local environment secret variables
├── composer.json          # Third-party PHP dependency manager
└── spark                  # CodeIgniter 4 CLI executable utility
```

### Explaining Key Folders (Backend):
*   `app/Config/`: Houses security keys, database credentials, routing rules, and active middleware lists.
*   `app/Controllers/`: Recieves HTTP request input parameters, triggers authentication, calls the business logic services, and returns a JSON HTTP response. Controllers must stay thin!
*   `app/Database/Migrations/`: Version control files for our database. We *never* use phpMyAdmin to manually create tables in development. We write migrations so the database can be rebuilt on any computer in seconds.
*   `app/Services/`: This folder does not exist by default in a fresh CodeIgniter 4 install. We create it to house complex business processes (like verifying Razorpay payments or compiling PDF invoices). This is the **Service Layer Pattern**.
*   `public/uploads/`: This is where uploaded images go. It sits under the `public/` directory so they are accessible to browsers via URL paths (e.g., `http://localhost:8080/uploads/products/rtx3080.jpg`).

---

## 3. Frontend Folder Structure (React Customer App)

The customer frontend uses React, React Router, Axios, and Tailwind CSS. We will structure it using a feature-grouped component model.

```
frontend/
├── public/                # Static assets (favicons, manifest.json)
│   └── index.html         # Single Page App index anchor
│
├── src/                   # Active React source code
│   ├── assets/            # Local static graphics (Logos, placeholders)
│   ├── components/        # Reusable global UI elements (Buttons, Inputs)
│   │   ├── Navbar.jsx
│   │   ├── Footer.jsx
│   │   └── ProductCard.jsx
│   ├── context/           # Global React Context states (Auth, Shopping Cart)
│   │   ├── AuthContext.jsx
│   │   └── CartContext.jsx
│   ├── hooks/             # Custom React Hooks (useAuth, useLocalStorage)
│   ├── layouts/           # Template layouts (MainLayout, DashboardLayout)
│   ├── pages/             # Page view containers loaded by React Router
│   │   ├── Home.jsx
│   │   ├── ProductList.jsx
│   │   ├── ProductDetail.jsx
│   │   ├── Cart.jsx
│   │   ├── Checkout.jsx
│   │   └── Login.jsx
│   ├── services/          # Axios HTTP clients for backend APIs
│   │   ├── api.js         # Base Axios config (interceptor handles JWT headers)
│   │   ├── authService.js
│   │   └── productService.js
│   ├── utils/             # Helper utilities (currency formatting, date formatters)
│   ├── App.jsx            # Main app router definition
│   ├── index.css          # Tailwind CSS system configurations
│   └── main.jsx           # React DOM mounting entry point
│
├── package.json           # Frontend packages lists and scripts
├── tailwind.config.js     # Tailwind themes, colors, and layout setup
└── vite.config.js         # Vite bundler configurations
```

### Explaining Key Folders (Frontend):
*   `src/components/`: Houses stateless, visual components that are shared across many pages. E.g., `ProductCard.jsx` is used on the Home Page, Category listing, and Wishlist pages.
*   `src/context/`: Manages states that must be shared globally across components. For example, `CartContext.jsx` tracks the items in the shopping cart, updating both the floating cart header icon and the checkout calculation page.
*   `src/pages/`: Contains full screens. These coordinate components. When React Router matches the path `/product/15`, it loads `ProductDetail.jsx`, which pulls product ID 15 from `productService.js` and updates the page details.
*   `src/services/api.js`: The central communication point. It sets the base URL for the backend (e.g., `http://localhost:8080/api/`) and defines an Axios interceptor to automatically inject our JWT Bearer token into all requests.

---

## 4. Admin Panel Folder Structure (React Admin CMS)

The Admin CMS is built as a separate React dashboard workspace, optimized for heavy CRUD forms, sales charts, and order processing workflows.

```
admin/
├── src/
│   ├── components/        # Admin UI elements (Sidebar, StatCard, Table)
│   │   ├── Sidebar.jsx
│   │   └── StatCard.jsx
│   ├── pages/             # Full dashboard admin screens
│   │   ├── Dashboard.jsx  # Analytics overview charts
│   │   ├── Products/      # CRUD folder for catalog items
│   │   │   ├── ProductList.jsx
│   │   │   ├── ProductAdd.jsx
│   │   │   └── ProductEdit.jsx
│   │   ├── Orders/        # Order list and shipping progress updates
│   │   │   ├── OrderList.jsx
│   │   │   └── OrderDetails.jsx
│   │   ├── RFQ/           # Wholesale inquiry verification screen
│   │   └── Users/         # RBAC roles management
│   ├── services/          # API calls specifically for admin modules
│   └── App.jsx
└── package.json
```

---

## 5. Architectural Mentoring: Project Folder Anti-Patterns

Let me share some folder structure mistakes that junior developers frequently make and how we avoid them:

### Anti-Pattern 1: The "Fat Controller"
*   **The Mistake**: Putting database query logic directly inside Controller methods.
*   **Why it's bad**: If you write your checkout calculations and database insertion code directly inside `OrderController->create()`, you cannot reuse that exact checkout logic for a Mobile App or console CLI script without copying and pasting the code.
*   **The Best Practice**: Keep controllers very thin (5-15 lines). All data query logic goes into **Models**, and all complex business computations (e.g., applying wholesale discounts) go into **Services**.

### Anti-Pattern 2: Monolithic React Component Folders
*   **The Mistake**: Putting all components into a single folder (`src/components/`) until you have 80 files with name conflicts.
*   **The Best Practice**: Group components logically. Global, layout-independent pieces (like `Button.jsx`) go into a shared `components/` folder, but files representing specific screens go into `pages/` (or grouped into subfolders like `pages/Products/`).

### Anti-Pattern 3: Capitalization Chaos
*   **The Mistake**: Mixing file casing (e.g., `productCard.jsx`, `Navbar.jsx`, `cart_service.js`). On Windows, filename casing is case-insensitive, but when you deploy the application to a Linux server, imports will break because Linux file systems are strictly case-sensitive.
*   **The Rule**:
    *   **React Components**: Always use **PascalCase** (e.g., `ProductCard.jsx`, `Layout.jsx`).
    *   **React hooks / utilities / services**: Use **camelCase** (e.g., `useLocalStorage.js`, `authService.js`).
    *   **PHP Classes / Namespaces**: PascalCase matching PSR-4 standards (e.g., `ProductController.php`).

---

## 6. Learning Notes

### What You Learned
*   How to configure a clean monorepo folder layout.
*   The MVC boundaries within CodeIgniter 4 (Controllers, Models, Views) and the addition of a Service Layer.
*   Designing decoupled folders in React (`components/` vs `pages/` vs `services/`).
*   The dangers of file casing discrepancies between Windows development environments and Linux production systems.

### Why It Matters
Establishing folder mapping early ensures Saurabh, Aditya, and Shreyash don't create overlapping folders or conflict on relative imports. Shreyash's components will look clean, and Saurabh's APIs will have a separation between routing controllers and database models.

### Interview Questions
1.  **Q**: What is PSR-4 autoloading in PHP, and how does it relate to folder structures?
    *   *Answer*: PSR-4 is a standard for autolinking PHP classes to file paths. It maps namespaces directly to folder layouts. For example, a class declared under the namespace `App\Controllers` must reside inside the directory `/app/Controllers/` with the filename matching the class name exactly.
2.  **Q**: Why is a Service Layer useful on top of the traditional Model-View-Controller (MVC) pattern?
    *   *Answer*: MVC isolates user interaction (Controller) from data schemas (Model). However, logic that involves *multiple* models (e.g., checking stock in `InventoryModel`, deducting balance in `UserModel`, and charging the card via `RazorpayService`) doesn't fit neatly into a single database model. The Service Layer provides a home for these cross-cutting business rules.

### Mini Assignment
Create the folders in your workspace manually matching the layout under `JbbIntern/docs/` and add dummy text files called `.gitkeep` to folders that are currently empty. Check if you can navigate using paths.

### Additional Reading
*   PHP Framework Interoperability Group (PHP-FIG) standards on PSR-4 autoloading rules.
*   Software Engineering Stack Exchange: "Anemic Domain Model vs Rich Domain Model".
