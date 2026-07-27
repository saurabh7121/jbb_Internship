# Chapter 1: Project Overview & Business Requirements

Hey there! Welcome to the foundation of our project. Before we write even a single line of code, we need to understand *what* we are building and *why* we are building it. 

As a junior developer, it's easy to fall into the trap of jumping straight into coding. However, senior engineers know that a clear understanding of the business goals and functional requirements saves hundreds of hours of refactoring later. Let's walk through the project scope, user types, and requirements.

---

## 1. Business Goal

We are building a custom e-commerce web application tailored for a **Computer Hardware Shop**. Computer hardware retail is unique because it caters to two very different customer segments:
1.  **Retail Customers (B2C)**: Individual consumers buying a single graphics card, RAM stick, or a pre-built PC. They expect a smooth, fast, and visually appealing shopping experience, immediate checkout, and payment options like UPI or credit cards.
2.  **Wholesale Customers (B2B)**: Local IT stores, office setups, or cyber café owners buying in bulk (e.g., 50 monitors or 100 SSDs). They don't pay standard retail prices. Instead, they expect custom bulk pricing, request-for-quote (RFQ) pipelines, and deferred payments or credit terms.

Our main goal is to build a unified system that handles both retail transactions and wholesale workflows under one database, managed by a custom CMS.

---

## 2. Functional Requirements (What the system MUST do)

Functional requirements describe the core features and behaviors of the software. Let's divide these by area:

### A. Customer-Facing Features
*   **Product Browsing**: Multi-tier catalog with categories (e.g., *Components*), subcategories (e.g., *Graphics Cards*), and brand-wise listings (e.g., *NVIDIA*, *ASUS*).
*   **Search & Filtering**: Search bar with real-time matching and filters based on specifications (price range, brand, stock status, and custom attributes like socket type for CPUs).
*   **Wishlist & Cart**: Persistent cart for logged-in users and session-based cart for guests.
*   **Checkout & Payments**: Standard retail checkout flow integrated with **Razorpay** (UPI, Cards, Netbanking).
*   **Wholesale Registration & RFQ (Request for Quote)**: Wholesalers can apply for dealer status by submitting tax documents (GSTIN). Once approved, they can request customized bulk quotes for large quantities instead of checking out via a standard cart.

### B. Admin & Management Features
*   **Dashboard & Analytics**: At-a-glance view of daily sales, low stock alerts, pending orders, and pending wholesale applications.
*   **Catalog Management**: Full CRUD operations for categories, subcategories, brands, and products.
*   **Inventory Tracking**: Alert limits for low stock, warehouse stock allocation, and manual stock updates.
*   **Order Fulfillment**: Status tracking (Pending, Confirmed, Shipped, Delivered, Cancelled) and generating invoices.
*   **Role-Based Administration**: Defining permissions for admins and store managers (e.g., restricting managers from viewing financial reports).

---

## 3. Non-Functional Requirements (How the system MUST behave)

Non-functional requirements (NFRs) specify criteria that judge the operation of a system rather than specific behaviors. Think of them as the quality attributes of the system.

*   **Security (Data Integrity & Safety)**: Protection against typical threats (SQL Injection, XSS, CSRF). All user passwords must be hashed, API endpoints must use JSON Web Tokens (JWT) for secure authentication, and payment gateways must run over HTTPS.
*   **Performance (Speed)**: Page load time should be under 2 seconds for product listings. APIs must respond within 200ms.
*   **Scalability**: The database design and API architecture must support up to 50,000 products and at least 500 concurrent users without degradation.
*   **Availability**: The server configuration must target 99.9% uptime.

---

## 4. User Types & Personas

Understanding who will use our application helps us design intuitive workflows. We have four primary user types:

```mermaid
graph TD
    A[Visitor / Guest] -->|Registers as| B[Retail Customer]
    A -->|Submits GSTIN/Documents| C[Wholesale Customer]
    D[Staff] -->|Processes Orders/Inventory| E[Manager]
    D -->|Full System Access| F[Admin]
```

### 1. Retail Customer
*   **Goal**: Find specific computer components at the best price and complete the purchase quickly.
*   **Key Action**: Add to cart, apply coupon codes, check out with UPI, track shipment.

### 2. Wholesale Customer
*   **Goal**: Source hardware in bulk at discounted prices, negotiate rates, and track wholesale invoices.
*   **Key Action**: Submit RFQ, submit tax details, review customized pricing sheets, track bulk delivery.

### 3. Manager
*   **Goal**: Monitor inventory levels, process customer orders, update product information, and answer customer queries.
*   **Key Action**: Edit product stock, change order status from "Shipped" to "Delivered", review contact submissions.
*   **Access Level**: Restricted access. Cannot modify system configurations, access application code, delete records permanently, or view high-level profit margin reports.

### 4. Admin
*   **Goal**: Oversee the entire store, configure core settings, approve wholesale dealers, and analyze sales reports.
*   **Key Action**: Manage user roles/permissions, view profit/loss reports, configure API payment keys.
*   **Access Level**: Super admin access.

---

## 5. Architectural Mentoring: Future Scalability

As your mentor, let me address a common question: **"How do we design this so it doesn't break if our traffic grows 100x?"**

### Why do we care about scalability?
If our hardware store runs a flash sale on NVIDIA RTX 5080 graphics cards, thousands of users will hit the site simultaneously. If we design a naive monolithic system where every page refresh hits the MySQL database directly to run a complex SQL JOIN across products, categories, reviews, and inventories, the database CPU usage will spike to 100% and crash the site. This is a common beginner mistake.

### Alternative Approaches to Scalability:
1.  **Vertical Scaling (Scale Up)**: Buying a larger server (more RAM, more CPU cores).
    *   *Pros*: Zero changes to application code. Easy.
    *   *Cons*: Has a hard physical limit. Extremely expensive.
2.  **Horizontal Scaling (Scale Out)**: Running multiple instances of the React frontend and CodeIgniter backend behind a Load Balancer (like Nginx or AWS ALB).
    *   *Pros*: Theoretically infinite scale. High availability (if one server dies, others handle the traffic).
    *   *Cons*: Requires a stateless architecture (session data cannot be saved on local file storage; it must be stored in Redis or DB).

### Best Practices for our Architecture:
*   **Read-Heavy vs. Write-Heavy Operations**: In e-commerce, 95% of traffic is browsing (Read), while only 5% is checking out (Write). We will design the product catalog APIs to be easily cacheable (using Redis or Memcached) to protect our MySQL database.
*   **Database Indexing**: Properly indexing search fields (like product name, category ID, price) so MySQL doesn't scan the entire table for every search query.
*   **Asynchronous Processing**: Tasks like sending order confirmation emails or WhatsApp messages shouldn't block the checkout API response. We should run them asynchronously or use a message queue so the customer gets a "Success" response instantly.

---

## 6. Learning Notes

### What You Learned
*   How to differentiate between Retail (B2C) and Wholesale (B2B) e-commerce dynamics.
*   The difference between Functional Requirements (features) and Non-Functional Requirements (quality parameters).
*   The role of personas in application workflow design.
*   The foundations of scaling web applications horizontally vs. vertically.

### Why It Matters
A solid project overview ensures that Saurabh (Backend), Aditya (Admin), Shreyash (Client), and Siddhesh (Integrations) are building towards the same exact scope. It prevents "scope creep" and guides database table constraints before database development begins.

### Interview Questions
1.  **Q**: What is the difference between functional and non-functional requirements? Give examples of both in an e-commerce context.
    *   *Answer*: Functional requirements describe *what* the system does (e.g., "The customer must be able to add a graphics card to their cart"). Non-functional requirements describe *how* it performs (e.g., "The add-to-cart API must respond in less than 150 milliseconds").
2.  **Q**: What is horizontal scaling, and why does it require a stateless backend?
    *   *Answer*: Horizontal scaling means adding more server nodes to distribute user traffic. If a backend keeps state (like local session files), user requests that jump between different nodes will lose their login session. Therefore, horizontal scaling requires storing session states in a centralized cache (like Redis) or using stateless JWT tokens.

### Mini Assignment
Draft a list of at least 3 custom attributes that a "Motherboard" product category would require (e.g., CPU Socket, Form Factor) compared to a "RAM" product category (e.g., Speed, DDR Version). Explain how your inventory database might support these differing characteristics.

### Additional Reading
*   *Designing Data-Intensive Applications* by Martin Kleppmann (Chapters 1 & 2 on Reliability, Scalability, and Maintainability).
*   The Twelve-Factor App methodology (specifically on statelessness and configuration).
