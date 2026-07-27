# Chapter 10: Security Enforcement Checklist

Hey there! In this chapter, we focus on the fortress walls of our application: **Web Security**. 

An e-commerce application is a high-value target for attackers because it stores customer emails, address records, business tax numbers, and interfaces with financial checkout gateways. One security vulnerability can lead to customer data leaks, credit card chargebacks, and legal liabilities. 

Let's walk through how professionals secure web applications.

---

## 1. Core Threat Mitigations & Solutions

### A. SQL Injection (SQLi)
*   **The Threat**: An attacker inserts malicious SQL code into input fields (like a search box) to run commands on the database, allowing them to bypass logins or dump all tables.
    *   *Bad PHP Code*:
        ```php
        $id = $_GET['id'];
        $db->query("SELECT * FROM products WHERE id = " . $id); // Dynamic string interpolation is highly vulnerable!
        ```
*   **The Mitigation (Best Practice)**: Always use **Prepared Statements** and **Parameter Binding**. We use CodeIgniter's Query Builder, which automatically binds parameters:
    ```php
    $productModel->where('id', $id)->first(); // Query Builder binds $id, rendering SQL Injection impossible.
    ```

---

### B. Cross-Site Scripting (XSS)
*   **The Threat**: An attacker posts malicious Javascript code (e.g., inside a product review comment) that gets saved to the database. When another customer loads that product review, the browser executes the attacker's script, letting them steal the customer's cookies or session credentials.
*   **The Mitigation**:
    1.  **Sanitization**: Strip HTML tags from review inputs.
    2.  **Output Escaping**: Escape all variables before rendering them in HTML:
        *   In PHP: Use `esc($variable, 'html')`.
        *   In React: React's default `{variable}` syntax automatically escapes values, protecting us from XSS. However, never use `dangerouslySetInnerHTML` unless you run the data through a sanitizer library (like `DOMPurify`).

---

### C. Cross-Site Request Forgery (CSRF)
*   **The Threat**: A logged-in customer visits a malicious website. That website has a hidden form that triggers a `POST` request to `http://api.hardware.local/api/v1/customer/checkout`. Because the customer is logged in, the browser automatically attaches their session cookies, placing an order without the customer's knowledge.
*   **The Mitigation**:
    *   Since our API is stateless and we store our JWT access token in memory (RAM), the browser *cannot* automatically attach it to headers for requests originating from other websites. This makes CSRF attacks virtually impossible.
    *   If using cookies for refresh tokens, configure them with **`SameSite=Strict`** to ensure the browser does not send the cookie for cross-site requests.

---

## 2. Advanced Security Enforcements

### Rate Limiting (API Throttling)
To prevent Brute Force attacks (where a computer tries thousands of passwords in seconds) and Denial of Service (DoS) attacks, we rate-limit API calls.
*   **Implementation**: Add the CodeIgniter Throttler Filter to authentication endpoints.
*   Find `app/Config/Filters.php` and configure rate limits on endpoints:
    ```php
    public array $filters = [
        'throttle' => [
            'before' => [
                'api/v1/auth/login',
                'api/v1/auth/register'
            ]
        ]
    ];
    ```
*   The system will automatically track IP addresses and return a `429 Too Many Requests` status if a user sends more than 60 requests per minute.

---

### Secure File Upload Configuration
Uploading product images is a high-risk vector. If an attacker uploads a PHP script disguised as an image (e.g. `malware.php`), and discovers where the files are stored, they can trigger that file in the browser and run commands on your server!

#### Upload Protection Checklist:
1.  **Mime-Type Validation**: Never trust the file extension (like checking if the name ends with `.jpg`). Check the actual file bytes.
    ```php
    // In CodeIgniter Validation Rules:
    'uploaded[file]|mime_in[file,image/jpg,image/jpeg,image/png,image/webp]'
    ```
2.  **Cryptographic File Renaming**: Do not save the image with its original name. If a user uploads `nvidia_card.png`, rename it to a random hash (e.g., `8f7b2c9a.png`) to prevent attackers from predicting the file path.
3.  **Disallow Script Execution in Uploads Folder**: Create an `.htaccess` file inside `public/uploads/` to disallow Apache from executing PHP scripts in that directory:
    ```apache
    # public/uploads/.htaccess
    <Files *.php>
        Order Deny,Allow
        Deny from all
    </Files>
    RemoveHandler .php .phtml .php3
    RemoveType .php .phtml .php3
    php_flag engine off
    ```

---

## 3. Server HTTP Security Headers

Configure Apache or your API middleware to send these headers with every response to secure client-server communication:

```http
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Content-Security-Policy: default-src 'self'; script-src 'self'; object-src 'none';
```
*   `X-Frame-Options: DENY`: Prevents other websites from embedding our store inside an `<iframe>`, protecting users from Clickjacking attacks.
*   `X-Content-Type-Options: nosniff`: Prevents browsers from guessing file types (MIME sniffing), blocking attackers from executing Javascript embedded inside image files.

---

## 4. Learning Notes

### What You Learned
*   Why Parameter Binding prevents SQL Injection.
*   Mitigating XSS using default React rendering behavior.
*   Why stateless token structures offer CSRF protection.
*   Adding Throttling policies to protect authentication forms.
*   Hardening uploads directories using MIME verification and `.htaccess` file constraints.

### Why It Matters
Security checklist implementations protect dealer tax files and payment data. It ensures Siddhesh (Integrations) has secure folder hooks and Saurabh's database is protected from SQL injection.

### Interview Questions
1.  **Q**: Explain the difference between encryption and hashing in cryptography.
    *   *Answer*: Hashing is a one-way mathematical function. It converts input data into a fixed-length string, and cannot be reversed (e.g. Bcrypt). Encryption is a two-way function. It scrambles input data using a key, and can be decrypted back to plain text if the key is provided (e.g. AES).
2.  **Q**: What is a Clickjacking attack, and how do HTTP headers prevent it?
    *   *Answer*: Clickjacking is when a malicious site displays our store inside a hidden iframe overlaying another page, tricking users into clicking buttons they didn't intend to. The header `X-Frame-Options: DENY` tells the browser never to render our website inside an iframe on another domain, preventing the exploit.

### Mini Assignment
Write a secure `.htaccess` file that blocks access to any files ending in `.log` or `.ini` inside your backend folder layout.

### Additional Reading
*   OWASP Top Ten Web Application Security Risks.
*   PortSwigger Web Security Academy (Free interactive labs for XSS, SQLi, CSRF).
