# Silicon Nexus - Premium B2B & B2C Hardware E-Commerce Platform

Welcome to **Silicon Nexus** (formerly JBB Component Studio), an enterprise-ready, high-performance retail and wholesale B2B/B2C computer hardware aggregator platform. Built with a decoupled architecture utilizing a React frontend and a CodeIgniter 4 REST API backend.

---

### 📸 Storefront Screenshots
Below are screenshots demonstrating our premium glassmorphic dark-mode design system:

| Homepage Storefront | B2B Wholesale Portal |
| :---: | :---: |
| ![Homepage Storefront](./Images/main.png) | ![B2B Wholesale Portal](./Images/Wholesale.png) |

| Shopping Cart | Mobile Responsive Dock |
| :---: | :---: |
| ![Shopping Cart](./Images/cart.png) | ![Mobile Responsive Dock](./Images/mobile.png) |

---

### 🔑 Default Credentials (Development)
For local testing and validation, use these default seeded credentials to access the **Admin Portal**:
*   **Administrator Email**: `admin@hardware.local`
*   **Password**: `AdminPass321`
*   **Role**: `super_admin`

For instructions on editing these credentials, refer to Method 1 & 2 inside the deployment guide.

---

### 🛠️ Technology Stack
*   **Frontend**: React.js, React Router, Axios, Tailwind CSS (for modern UI layout and responsive design).
*   **Backend**: PHP (v8.1+), CodeIgniter 4 (MVC Framework for robust REST API design).
*   **Database**: MySQL (optimized for relational integrity and transactional reliability).
*   **Admin Panel**: Custom Content Management System (CMS) integrated with React for administrative workflows.
*   **Architecture**: Decoupled Client-Server (`Frontend → REST API → CodeIgniter Backend → MySQL Database`).

---

### 📖 Documentation Chapters

Detailed architecture, setup, and specification blueprints are organized in the `docs/` folder:

1.  **[Chapter 1: Project Overview](./docs/01_project_overview.md)**
    *   Business objectives, user personas, functional and non-functional requirements.
2.  **[Chapter 2: Software Architecture](./docs/02_software_architecture.md)**
    *   Logical architecture, sequence diagrams for payments and authentication.
3.  **[Chapter 3: Folder Structure Reference](./docs/03_folder_structure.md)**
    *   Directory mapping for CodeIgniter, React, and build configurations.
4.  **[Chapter 4: Development Environment Setup](./docs/04_dev_env_setup.md)**
    *   Prerequisites, XAMPP config, virtual hosts, and database setup.
5.  **[Chapter 5: Relational Database Design](./docs/05_database_design.md)**
    *   ERD, table structures, keys, constraints, and normalizations.
6.  **[Chapter 6: REST API Specification](./docs/06_api_documentation.md)**
    *   REST endpoint schema, validation rules, and status code standards.
7.  **[Chapter 7: Authentication & Authorization Flow](./docs/07_authentication_system.md)**
    *   JWT mechanism, password hashing, and role middleware filters.
8.  **[Chapter 8: Backend Implementation Roadmap](./docs/08_implementation_roadmap.md)**
    *   Coding tutorials from installation to final B2B admin panels.
9.  **[Chapter 9: Coding Standards](./docs/09_coding_standards.md)**
    *   PSR standard rules, SOLID principles, and commit strategies.
10. **[Chapter 10: Security Enforcement Checklist](./docs/10_security_checklist.md)**
    *   Mitigating SQL Injection, XSS, CSRF, and rate-limiting.
11. **[Chapter 11: Deployment & Server Readiness](./docs/11_deployment_prep.md)**
    *   Apache VirtualHost configurations, cache setups, and backup rules.
12. **[Chapter 12: Testing and Debugging Preparation](./docs/12_testing_preparation.md)**
    *   API testing logs, database queries inspections, and error tracing.
13. **[Chapter 13: Production Deployment Guide](./docs/deployment_guide.md)**
    *   Vite compilation rules, Apache SPA rewrites (`.htaccess`), and CORS hardening.
