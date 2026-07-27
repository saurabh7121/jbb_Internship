# Chapter 7: Authentication & Authorization Flow

Hey there! In this chapter, we are designing the shield of our e-commerce platform: the **Authentication and Authorization System**. 

Security is the area where beginners make the most dangerous mistakes. When handling password data and access control, we cannot afford to guess. Let's deep-dive into how professionals implement security structures.

---

## 1. JSON Web Tokens (JWT) Under the Hood

Because our backend REST API is stateless, it doesn't remember who is logged in. Every request must authenticate itself. We do this using a **JSON Web Token (JWT)**, which consists of three parts separated by dots (`.`):

```
Header.Payload.Signature
```

1.  **Header**: Specifies the token type (JWT) and the signing algorithm (typically `HS256` - HMAC SHA-256).
2.  **Payload (Claims)**: Contains the encoded user data (such as user ID, role, and expiration timestamp). **Do not put passwords or credit card details here**, as payloads are only Base64Url-encoded and can be decoded easily by anyone.
3.  **Signature**: The cryptographic check. It is computed by taking the Base64 header, the Base64 payload, and hashing them using a secret key stored *only* on our backend server.
    *   *Why is this secure?* If a user tries to modify their role in the payload from "customer" to "admin" on their computer, the local signature will no longer match the server's signature. The backend will detect this tampering and block the request.

---

## 2. Token Lifecycle: Access vs. Refresh Tokens

We split our authentication tokens into two types to balance security and user convenience:

```mermaid
sequenceDiagram
    participant React as Frontend Client
    participant Server as CodeIgniter Backend

    React->>Server: POST /api/v1/auth/login
    Server-->>React: HTTP 200 OK (Access Token in body, Refresh Token in HttpOnly Cookie)
    Note over React, Server: 15 minutes pass... Access Token expires
    React->>Server: GET /api/v1/customer/orders (Expired Access Token)
    Server-->>React: HTTP 401 Unauthorized (Access token expired)
    React->>Server: POST /api/v1/auth/refresh (Sends HttpOnly Cookie)
    Server->>Server: Verify Refresh Token against secret key
    Server-->>React: HTTP 200 OK (New Access Token in body)
    React->>Server: GET /api/v1/customer/orders (New Access Token)
    Server-->>React: HTTP 200 OK (Returns orders data)
```

### A. Access Token
*   **Lifespan**: Short-lived (e.g., 15 minutes).
*   **Storage**: Saved in the React app's memory (RAM variables). **Never save it to LocalStorage**, as malicious browser scripts (XSS attacks) can read LocalStorage and steal the token.
*   **Transport**: Attached to the HTTP Authorization header: `Authorization: Bearer <token>`.

### B. Refresh Token
*   **Lifespan**: Long-lived (e.g., 7 days).
*   **Storage**: Stored in the browser's cookies with the **`HttpOnly`**, **`Secure`**, and **`SameSite=Strict`** flags active.
*   *Why HttpOnly?* Javascript scripts are blocked from reading `HttpOnly` cookies. This protects the token from XSS thefts.
*   **Transport**: Automatically sent by the browser during request redirects to the refresh endpoint.

---

## 3. Password Security: Hashing vs. Encryption

Let me explain the difference between hashing and encryption:

*   **Encryption** is a **two-way** process. If you encrypt a password using a key, you can decrypt it back into plain text. **Never encrypt passwords.** If a hacker breaks into your database and steals the encryption key, they will obtain every customer's plain password.
*   **Hashing** is a **one-way** cryptographic function. You can run a password through a hashing algorithm (like **bcrypt** or **Argon2**), but it is mathematically impossible to reverse the resulting hash back to the original password.
    *   When checking a password during login, the system hashes the input password and checks if the hash matches the database record.
    *   **PHP standard**: We use `password_hash($password, PASSWORD_BCRYPT)` and verify it using `password_verify($password, $hash)`.

---

## 4. Role-Based Access Control (RBAC) & CodeIgniter Filters

We enforce RBAC using **CodeIgniter 4 Filters** (often called Middleware in other frameworks). Filters intercept HTTP requests before they reach the Controller.

We need two primary filters:
1.  **`CorsFilter`**: Configures authorization headers for incoming requests from other hosts.
2.  **`AuthFilter`**: Checks if the request header contains a valid JWT and assigns the user's details to the request namespace.

Here is the conceptual structure of our authorization middleware:

```php
<?php

namespace App\Filters;

use CodeIgniter\Filters\FilterInterface;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;
use Config\Services;
use Exception;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;

class AuthFilter implements FilterInterface
{
    public function before(RequestInterface $request, $arguments = null)
    {
        $authHeader = $request->getServer('HTTP_AUTHORIZATION');
        
        if (empty($authHeader)) {
            return Services::response()
                ->setJSON(['status' => 'error', 'message' => 'Token required'])
                ->setStatusCode(401);
        }

        try {
            $token = explode(' ', $authHeader)[1]; // Extract token from "Bearer <token>"
            $key = getenv('JWT_SECRET_KEY');
            
            // Decodes and validates signature and expiry
            $decoded = JWT::decode($token, new Key($key, 'HS256'));
            
            // Inject decoded user details into the request
            $request->user = $decoded;

            // Check specific RBAC role arguments if defined in routes (e.g. ['admin'])
            if (!empty($arguments)) {
                $userRole = $decoded->role;
                if (!in_array($userRole, $arguments)) {
                    return Services::response()
                        ->setJSON(['status' => 'error', 'message' => 'Access forbidden'])
                        ->setStatusCode(403);
                }
            }
        } catch (Exception $e) {
            return Services::response()
                ->setJSON(['status' => 'error', 'message' => 'Invalid or expired token'])
                ->setStatusCode(401);
        }
    }

    public function after(RequestInterface $request, ResponseInterface $response, $arguments = null)
    {
        // No post-processing needed
    }
}
```

### Configuring Protected Routes (Config/Routes.php)
We assign the `AuthFilter` to routes to restrict access. For example:

```php
$routes->group('api/v1', function($routes) {
    // Public routes
    $routes->post('auth/login', 'AuthController::login');
    $routes->get('products', 'ProductController::index');

    // Customer-only protected routes
    $routes->group('customer', ['filter' => 'auth:customer'], function($routes) {
        $routes->get('orders', 'OrderController::listCustomerOrders');
        $routes->post('cart', 'CartController::addToCart');
    });

    // Admin-only protected routes
    $routes->group('admin', ['filter' => 'auth:admin,manager'], function($routes) {
        $routes->post('products', 'ProductController::create');
        $routes->put('products/(:num)', 'ProductController::update/$1');
        $routes->get('reports/sales', 'ReportController::salesOverview');
    });
});
```

---

## 5. Architectural Mentoring: JWT Blacklisting

A common security problem with JWT is: **"If a customer reports their card stolen, or an admin deletes a user, how do we revoke their access token before its 15-minute expiry?"**

### Alternative Approaches:
1.  **Wait for Expiry**: Do nothing and let the token expire naturally.
    *   *Con*: High security risk. A blocked user can continue calling APIs for up to 15 minutes.
2.  **Database Lookup**: Check the database for every single request to verify if the user account is active.
    *   *Con*: Defeats the speed advantage of stateless JWT, as we must run a SQL query for every single API call.
3.  **Redis Blacklist (Industry Best Practice)**:
    *   When an account is suspended or a user logs out, we write their active JWT ID (jti claim) to a fast in-memory key-value cache (**Redis**) with an expiry matching the token's remaining lifespan.
    *   During the filter validation step, the server runs a quick query on Redis (which takes < 1 millisecond). If the token is found in the blacklist, the request is rejected immediately.

---

## 6. Learning Notes

### What You Learned
*   The structure of a JSON Web Token (JWT) and signature generation.
*   Securing access and refresh token storage against XSS hijackers.
*   Why bcrypt hashing is safe for passwords compared to encryption.
*   Enforcing RBAC parameters in route middleware using CodeIgniter Filters.
*   The concepts behind token revocation using cache databases (Redis).

### Why It Matters
Authentication secures customer data. Setting up secure HTTP cookies protects dealer credentials, while establishing filter authorization prevents user routing bypasses.

### Interview Questions
1.  **Q**: What is the purpose of adding a random "Salt" value to a password before hashing it?
    *   *Answer*: A salt is random data added to the password input before hashing. It ensures that two users who use the exact same password (e.g. "password123") end up with completely different hashes in the database. This prevents hackers from using "Rainbow Tables" (pre-computed lists of common hashes) to reverse-lookup passwords.
2.  **Q**: If an attacker intercepts a user's JWT access token, what prevents them from impersonating that user indefinitely?
    *   *Answer*: The token has a short expiration limit (e.g., 15 minutes). Once it expires, the attacker must present a refresh token to obtain a new one. Since the refresh token is stored inside an HttpOnly cookie mapped to a specific domain, the attacker cannot read it, stopping the impersonation loop.

### Mini Assignment
Write a PHP script using CodeIgniter's password utilities to hash a password, print the resulting string, and verify if it matches a user's login form input. Note how the resulting hash changes every time you execute the script.

### Additional Reading
*   JWT.io (Tool and documentation on standard claims specifications).
*   OWASP Cheat Sheet Series: Password Storage Cheat Sheet.
