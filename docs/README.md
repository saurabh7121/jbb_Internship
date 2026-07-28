# E-Commerce Platform for Computer Hardware Shop (Wholesale + Retail)
## Project Documentation & Developer Blueprint

Welcome to the official developer blueprint and documentation for the Custom E-Commerce Website. This repository contains the complete specification, architecture, and step-by-step guides for building the system.

This documentation is designed to act as a **Software Design Document (SDD)** and a **Developer Handbook**. If you are a junior developer, this will guide you through setting up, designing, and coding the e-commerce system from scratch.

---

### 📸 Storefront Screenshots
Below are screenshots demonstrating our premium glassmorphic dark-mode design system:

| Homepage Storefront | B2B Wholesale Portal |
| :---: | :---: |
| ![Homepage Storefront](../Images/main.png) | ![B2B Wholesale Portal](../Images/Wholesale.png) |

| Shopping Cart | Mobile Responsive Dock |
| :---: | :---: |
| ![Shopping Cart](../Images/cart.png) | ![Mobile Responsive Dock](../Images/mobile.png) |

---

### 🛠️ Technology Stack
*   **Frontend**: React.js, React Router, Axios, Tailwind CSS (for modern UI layout and responsive design).
*   **Backend**: PHP (v8.1+), CodeIgniter 4 (MVC Framework for robust REST API design).
*   **Database**: MySQL (optimized for relational integrity and transactional reliability).
*   **Admin Panel**: Custom Content Management System (CMS) integrated with React for administrative workflows.
*   **Architecture**: Decoupled Client-Server (`Frontend → REST API → CodeIgniter Backend → MySQL Database`).

---

### 🔑 Default Credentials (Development)
For local testing and validation, use these default seeded credentials to access the **Admin Portal**:
*   **Administrator Email**: `admin@hardware.local`
*   **Password**: `AdminPass321`
*   **Role**: `super_admin`

For instructions on editing these credentials, refer to Method 1 & 2 inside the deployment guide.

---

### 👥 Team Responsibilities

| Role | Developer | Key Responsibilities |
| :--- | :--- | :--- |
| **Backend & Database** | **Saurabh** | Database design, CodeIgniter setup, migration, seeder, all REST APIs (Authentication, Product, Category, Brand, Orders, Reports, Inventory). |
| **Admin Panel** | **Aditya** | Dashboard UI, product management forms, banner manager, order processing dashboard, activity logs, RBAC panel. |
| **Customer Website** | **Shreyash** | Home page, listing page, product details, search and multi-facet filters, shopping cart, checkout, dashboard, SEO optimization. |
| **Integrations & Security** | **Siddhesh** | Payment gateways (Razorpay, PhonePe, PayU, Cashfree), communication hooks (Email, WhatsApp, SMS), wholesale RFQ structure, security hardening, deployment prep. |

---

### 📖 Documentation Directory

Click on any link below to navigate to the corresponding chapter:

1.  **[Chapter 1: Project Overview](file:///c:/Users/Sau/Desktop/Projects/JbbIntern/docs/01_project_overview.md)**
    *   Business objectives, user personas (Retail, Wholesale, Admin, Manager), functional and non-functional requirements, and future scalability.
2.  **[Chapter 2: Software Architecture](file:///c:/Users/Sau/Desktop/Projects/JbbIntern/docs/02_software_architecture.md)**
    *   System interactions, logical architecture, databases, Mermaid sequence diagrams for authentication, order management, payment settlement, and image uploads.
3.  **[Chapter 3: Folder Structure Reference](file:///c:/Users/Sau/Desktop/Projects/JbbIntern/docs/03_folder_structure.md)**
    *   Comprehensive folder mapping for CodeIgniter, React, assets, configuration, and build folders.
4.  **[Chapter 4: Development Environment Setup](file:///c:/Users/Sau/Desktop/Projects/JbbIntern/docs/04_dev_env_setup.md)**
    *   Prerequisites, XAMPP config, Composer packages, VS Code extensions, database server configuration, and environment setup.
5.  **[Chapter 5: Relational Database Design](file:///c:/Users/Sau/Desktop/Projects/JbbIntern/docs/05_database_design.md)**
    *   Entity-Relationship Diagram (ERD), table structures, keys, data types, indexes, and normalizations (1NF, 2NF, 3NF).
6.  **[Chapter 6: REST API Specification](file:///c:/Users/Sau/Desktop/Projects/JbbIntern/docs/06_api_documentation.md)**
    *   Full REST endpoint schema, validation rules, HTTP status codes, error messaging standards, and request/response payloads.
7.  **[Chapter 7: Authentication & Authorization Flow](file:///c:/Users/Sau/Desktop/Projects/JbbIntern/docs/07_authentication_system.md)**
    *   JWT mechanism, security of refresh tokens, RBAC, password hashing, and middleware checks.
8.  **[Chapter 8: Step-by-Step Backend Implementation Roadmap](file:///c:/Users/Sau/Desktop/Projects/JbbIntern/docs/08_implementation_roadmap.md)**
    *   Your primary guide as a junior developer. Coding tutorials from CI4 installation to final deployment hooks.
9.  **[Chapter 9: Software Design & Coding Standards](file:///c:/Users/Sau/Desktop/Projects/JbbIntern/docs/09_coding_standards.md)**
    *   PSR standard rules, SOLID principles, DRY/KISS/YAGNI, branch management, and commit strategies.
10. **[Chapter 10: Security Enforcement Checklist](file:///c:/Users/Sau/Desktop/Projects/JbbIntern/docs/10_security_checklist.md)**
    *   Mitigating SQL Injection, XSS, CSRF, insecure file uploads, rate-limiting, and standard CORS.
11. **[Chapter 11: Deployment & Server Readiness](file:///c:/Users/Sau/Desktop/Projects/JbbIntern/docs/11_deployment_prep.md)**
    *   Apache VirtualHost configurations, caching structures, automated backup schedules, and logging.
12. **[Chapter 12: Testing and Debugging Preparation](file:///c:/Users/Sau/Desktop/Projects/JbbIntern/docs/12_testing_preparation.md)**
    *   How to verify the APIs, debug database queries, check requests via browser consoles, and inspect logs.
