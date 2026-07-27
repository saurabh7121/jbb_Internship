# Chapter 2: Software Architecture

Welcome back! In this chapter, we're laying out the blueprints for the physical and logical structure of our application. If you've only built local monoliths before (where the server generates the HTML and talks directly to a local database inside the same process), this chapter will open your eyes to modern decoupled web architecture.

---

## 1. Overall System Architecture

We are using a **Decoupled Architecture** (also known as a headless or client-server separation model). The frontend and backend run as completely separate systems, communicating solely over HTTPS using JSON formatted REST APIs.

```mermaid
graph LR
    subgraph Client Layer [Frontend Client]
        React[React SPA Client]
        Admin[Custom Admin CMS]
    end

    subgraph API Gateway / HTTP Server
        Nginx[Apache / Nginx Router]
    end

    subgraph Application Layer [Backend API Server]
        CI4[CodeIgniter 4 Framework]
        Auth[Auth Middleware]
        Controllers[API Controllers]
        Models[Models & Services]
    end

    subgraph Database Layer [Storage]
        MySQL[(MySQL Database)]
    end

    React -->|REST HTTPS / JSON| Nginx
    Admin -->|REST HTTPS / JSON| Nginx
    Nginx --> CI4
    CI4 --> Auth
    Auth --> Controllers
    Controllers --> Models
    Models --> MySQL
```

### Mentoring Moment: Why Decouple Frontend and Backend?
As a junior developer, you might ask: *"Isn't it easier to just use PHP CodeIgniter to generate the HTML pages using PHP Views? Why build a React app and a separate PHP API?"*

Here is why large companies (like Amazon, Netflix, and Flipkart) decouple their systems:
*   **Separation of Concerns**: The frontend team (Shreyash & Aditya) can focus entirely on UX, rendering, CSS, and state management. The backend team (Saurabh & Siddhesh) can focus on data validation, security, business logic, and database query optimization.
*   **Multiple Clients, One Backend**: Today, we are building a React website. Tomorrow, the owner of the computer shop might want an Android or iOS app. If we decoupled our backend into REST APIs, the mobile app can connect to the *exact same API endpoints* without us changing a single line of backend PHP code.
*   **Independent Scaling**: Frontend assets (React HTML/JS/CSS) are static. We can distribute them globally via a CDN (Content Delivery Network like Cloudflare or AWS CloudFront) so the page loads instantly anywhere. Our PHP server only gets hit when actual data is requested (like loading products or checking out).

---

## 2. Core Workflow Sequence Diagrams

Let's visualize how data flows through the application for the most critical actions.

### A. Authentication & Route Authorization Flow
We use **JSON Web Tokens (JWT)** for authentication. The client stores the token and attaches it to the HTTP Authorization header for subsequent API requests.

```mermaid
sequenceDiagram
    autonumber
    actor User as Customer / Admin
    participant React as React Frontend
    participant Route as React Route Guard
    participant Server as CodeIgniter Backend
    participant DB as MySQL Database

    User->>React: Enter Username & Password
    React->>Server: POST /api/auth/login (Payload: email, password)
    Server->>DB: Query user record by email
    DB-->>Server: User record (with hashed password)
    Server->>Server: Verify password hash (bcrypt)
    
    alt Credentials Invalid
        Server-->>React: HTTP 401 Unauthorized (Error JSON)
        React-->>User: Show Error "Invalid credentials"
    else Credentials Valid
        Server->>Server: Generate JWT Access Token (short-lived: 15m) & Refresh Token (long-lived: 7d)
        Server-->>React: HTTP 200 OK (Tokens + User Meta)
        React->>React: Save Access Token in Memory, Refresh Token in Secure HTTP-only Cookie
    end

    User->>React: Navigate to "/dashboard"
    React->>Route: Check local access token
    Route-->>React: Token active, render dashboard
    React->>Server: GET /api/customer/orders (Headers: Authorization: Bearer <Access Token>)
    Server->>Server: Validate JWT Signature & Check Expiry
    Server->>DB: Query orders where customer_id = JWT.sub
    DB-->>Server: Orders List
    Server-->>React: HTTP 200 OK (Orders JSON)
    React-->>User: Render order list table
```

---

### B. Order to Payment Pipeline (Razorpay Integration)
To avoid fraud and secure transaction processing, payments must follow a strict three-way handshake: Client initialization, Provider checkout, and Server verification.

```mermaid
sequenceDiagram
    autonumber
    actor User as Customer
    participant React as React Frontend
    participant Server as CodeIgniter Backend
    participant DB as MySQL Database
    participant Gateway as Razorpay API

    User->>React: Click "Place Order" (Cart contents)
    React->>Server: POST /api/orders/checkout (Payload: address, cart_items)
    Server->>DB: Verify stock levels & calculate total price
    DB-->>Server: Stock confirmed, total calculated
    Server->>DB: Create Order (Status: Pending) & Payment Session (Status: Initiated)
    Server->>Gateway: Create Razorpay Order (Amount, Currency, Receipt ID)
    Gateway-->>Server: Return Razorpay Order ID (rzp_order_id)
    Server->>DB: Update Payment Session with rzp_order_id
    Server-->>React: HTTP 201 Created (Order Metadata + rzp_order_id)

    React->>Gateway: Open Razorpay Checkout Modal (rzp_order_id)
    Gateway->>User: Display payment methods (UPI, Card)
    User->>Gateway: Complete payment authorisations
    Gateway-->>React: Return Payment Proof (razorpay_payment_id, razorpay_signature)

    React->>Server: POST /api/payments/verify (Payload: payment_id, order_id, signature)
    Server->>Server: Re-calculate HMAC-SHA256 signature locally with secret key
    
    alt Signatures Match (Success)
        Server->>DB: Update Order Status to "Paid", deduct stock inventory
        Server->>DB: Record Transaction record
        Server-->>React: HTTP 200 OK (Order Confirmed JSON)
        React->>User: Display "Thank you! Order Confirmed" screen
    else Signatures Mismatch (Fraud Check)
        Server->>DB: Update Payment Session status to "Failed"
        Server-->>React: HTTP 400 Bad Request (Verification Failed)
        React->>User: Display "Payment Verification Failed" error
    end
```

---

### C. Secure Image Upload Flow
Uploading files directly to a database degrades database performance. Instead, we upload physical files to the server's directory structure and store references (URLs) in the database.

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Store Administrator
    participant React as Admin React App
    participant Server as CodeIgniter Backend
    participant OS as Server File System
    participant DB as MySQL Database

    Admin->>React: Choose Product Image & Click "Upload"
    React->>Server: POST /api/products/upload-image (Multipart FormData: file)
    Server->>Server: Validate file size (max 2MB), Mime-type (jpeg, png, webp)
    
    alt Validation Fails
        Server-->>React: HTTP 422 Unprocessable Entity (Validation Error)
        React-->>Admin: Show Error "Only image files under 2MB allowed"
    else Validation Passes
        Server->>Server: Generate cryptographically secure random filename (e.g., prod_82f1b.webp)
        Server->>OS: Save file in `/uploads/products/`
        OS-->>Server: Confirm file saved
        Server-->>React: HTTP 201 Created (Image URI path: /uploads/products/prod_82f1b.webp)
    end

    Admin->>React: Fills rest of Product Form, inputs image path, clicks "Save"
    React->>Server: POST /api/products (Payload: name, price, stock, image_url)
    Server->>DB: Insert product details (image_url stored as string)
    DB-->>Server: Return Insert ID
    Server-->>React: HTTP 201 Created (Product object JSON)
    React-->>Admin: Show toast alert "Product added successfully!"
```

---

### D. Inventory Alerts & Sync Flow
For computer components (like limited-run graphics cards), real-time stock sync is vital. If two users check out the same card at the exact same moment, we must avoid double-selling (overselling).

```mermaid
sequenceDiagram
    autonumber
    participant DB as MySQL Database (Transaction Lock)
    participant Server as CodeIgniter Backend
    participant Queue as Email/SMS Service
    participant Admin as Admin Panel Dashboard

    Server->>DB: SELECT stock FROM inventory WHERE product_id = X FOR UPDATE (Locks Row)
    DB-->>Server: Return stock count (e.g., 1 remaining)
    
    alt Stock > Quantity Demanded
        Server->>DB: UPDATE inventory SET stock = stock - 1 WHERE product_id = X
        DB-->>Server: Confirm Update
        Server->>Server: Release Transaction Lock
        
        alt Stock <= low_stock_threshold (e.g., 2 items)
            Server->>DB: Insert Notification Alert
            Server->>Queue: Dispatch notification alert (Send Email to Manager)
            Queue-->>Admin: Display live "Low Stock Alert" counter on admin dashboard
        end
    else Stock Out
        Server->>Server: Rollback Transaction, release Lock
        Server-->>Server: Throw OutOfStockException
    end
```

---

## 3. Architectural Mentoring: Session vs. Stateless REST APIs

As a junior developer, you might be accustomed to PHP's global `$_SESSION` variable. When a user logs in, you write `$_SESSION['user_id'] = $id;`, and PHP handles the rest by setting a session ID in the browser's cookies and reading session data from a file on the server.

### Why session-based authentication fails in modern APIs:
1.  **Scaling Issues**: If your site grows and you run 3 backend servers behind a load balancer, Server A will not have the session file stored on Server B. If a user logs in on Server A, and their next checkout request hits Server B, they will suddenly be logged out!
2.  **CORS & Mobile Restrictions**: Mobile apps (Android/iOS) do not handle standard browser cookies easily. If your mobile app tries to make API requests, managing session cookies is a developer headache.
3.  **State Management**: Session-based servers must maintain memory or disk files for *every* connected client. If 10,000 customers are browsing, your server has to track 10,000 active sessions.

### The Stateless Alternative: JWT (JSON Web Tokens)
With JWTs, the server stores **no session data**. Instead, when the user logs in, the server generates a token containing the user's ID and role, signs it with a secret key, and sends it back to the client.

For every future request, the client sends this token. The server simply validates the cryptographic signature. If the signature is valid, the server trusts the data inside the token (like the user ID).
*   *Pros*: Completely stateless. Any backend server node can validate the token. Perfect for mobile apps.
*   *Cons*: Once a JWT is issued, it is valid until it expires. You cannot easily "revoke" a JWT access token immediately unless you implement a token blocklist (using Redis). This is why access tokens are made very short-lived (e.g., 15 minutes) and are refreshed using long-lived refresh tokens.

---

## 4. Learning Notes

### What You Learned
*   How client-server systems decouple frontend UI from backend business data.
*   Designing sequence diagrams for common transaction flows (JWT Authentication, Razorpay checkout, image upload validations, row locking in databases).
*   Why session-full apps don't scale horizontal server pools easily.
*   The concepts of JWT and why statelessness benefits REST APIs.

### Why It Matters
Establishing this logical architecture ensures Shreyash (Client Website) knows he has to expect a Razorpay transaction token from the frontend script and hand it to Saurabh's backend endpoint for verification. It also ensures Siddhesh implements the image upload verification correctly on the server rather than letting the client write files directly.

### Interview Questions
1.  **Q**: In our database flow for checkout, we used `FOR UPDATE`. What does this SQL clause do, and why is it important in e-commerce?
    *   *Answer*: `FOR UPDATE` is a pessimistic row-locking clause. When a transaction reads a row with this clause, it locks the row so other concurrent transactions cannot modify or lock it until the first transaction commits or rolls back. This prevents "race conditions," where two users purchase the final stock of a product at the exact same millisecond, leading to negative inventory.
2.  **Q**: Why should we store image paths in the database rather than storing raw image binary data (BLOBs)?
    *   *Answer*: Storing raw images in databases makes the database backups massive and slow. It also increases the database memory (RAM) usage because queries loading products must read huge binary streams. Storing a simple string (URL) keeps the database fast and small, and lets us serve the images directly from Apache's file system or a CDN, which is highly optimized for static file delivery.

### Mini Assignment
Draw a sequence diagram representing a user requesting a password reset. Show the interactions between the React client, CodeIgniter API, the MySQL Database (which stores a temporary reset token and expiry), and an external Email dispatch system.

### Additional Reading
*   *Restful Web Services* by Leonard Richardson (Understanding Richardson Maturity Model).
*   Web Security Academy: JWT Vulnerabilities (PortSwigger).
