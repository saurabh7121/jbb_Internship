# Chapter 6: REST API Specification

Hello! In this chapter, we establish the **API Contract** for our system. 

When frontend and backend developers work in separate folders, they *must* agree on exactly how data will look when sent over the network. If Shreyash expects the API to return the product price as `retail_price` but Saurabh names the field `price` in the backend JSON response, the frontend UI will display `NaN` or crash. 

To prevent this, we write a rigid REST API specification. Let's study how a professional API structure is designed.

---

## 1. Standard API Response Formats

Every single API endpoint in our application must return JSON and follow one of these two standard wrappers:

### Success Response Wrapper
```json
{
  "status": "success",
  "message": "Operation completed successfully.",
  "data": {} 
}
```
*(If returning a list with pagination, we include a `pagination` key inside data)*

### Error Response Wrapper
```json
{
  "status": "error",
  "message": "Validation failed.",
  "errors": {
    "email": "The email address is already registered.",
    "password": "Password must be at least 8 characters."
  }
}
```

---

## 2. HTTP Methods & Status Codes Cheat Sheet

We strictly map actions to correct **HTTP Methods** (verbs) and return descriptive **HTTP Status Codes**:

| Status Code | Code Title | Common Usage |
| :--- | :--- | :--- |
| **`200`** | `OK` | Standard success response for reads (`GET`) or updates (`PUT`). |
| **`201`** | `Created` | Returned after successful creations (`POST` like creating an order). |
| **`400`** | `Bad Request` | Payload syntax error, or action cannot be completed (e.g., payment verification signature failed). |
| **`401`** | `Unauthorized` | Missing or expired authorization credentials (JWT missing/expired). |
| **`403`** | `Forbidden` | User is authenticated but does not have permission (e.g., a customer trying to access an Admin API). |
| **`404`** | `Not Found` | Requested resource (product ID, order number) does not exist. |
| **`422`** | `Unprocessable` | Request validation failed (e.g., email format invalid). |
| **`500`** | `Internal Error` | Database connection crashed or PHP code threw an uncaught exception. |

---

## 3. Core REST API Endpoint Catalog

Let's specify the primary API endpoints. All URLs are prefixed by `/api/v1`.

### Category A: Authentication API

#### 1. POST `/api/v1/auth/register`
*   **Authentication**: None (Guest)
*   **Validation Rules**:
    *   `email`: `required|valid_email|is_unique[users.email]`
    *   `password`: `required|min_length[8]`
    *   `first_name`: `required|alpha_space`
    *   `last_name`: `required|alpha_space`
    *   `phone`: `required|numeric|exact_length[10]`
*   **Request Payload**:
    ```json
    {
      "email": "customer@example.com",
      "password": "SecurePassword123",
      "first_name": "Saurabh",
      "last_name": "Sharma",
      "phone": "9876543210"
    }
    ```
*   **Response (201 Created)**:
    ```json
    {
      "status": "success",
      "message": "User registered successfully.",
      "data": {
        "user_id": 14,
        "email": "customer@example.com"
      }
    }
    ```

#### 2. POST `/api/v1/auth/login`
*   **Authentication**: None
*   **Validation Rules**:
    *   `email`: `required|valid_email`
    *   `password`: `required`
*   **Request Payload**:
    ```json
    {
      "email": "customer@example.com",
      "password": "SecurePassword123"
    }
    ```
*   **Response (200 OK)**:
    ```json
    {
      "status": "success",
      "message": "Login successful.",
      "data": {
        "access_token": "eyJhbGciOi...",
        "user": {
          "id": 14,
          "email": "customer@example.com",
          "role": "customer"
        }
      }
    }
    ```
    *(Note: The refresh token is set in a secure `HttpOnly` response cookie named `refresh_token`)*

---

### Category B: Product Catalog API

#### 3. GET `/api/v1/products`
*   **Authentication**: None
*   **Query Parameters**:
    *   `page` (int, default: 1)
    *   `limit` (int, default: 10)
    *   `search` (string, optional)
    *   `category` (string slug, optional)
    *   `brand` (string slug, optional)
    *   `sort` (string: `price_asc`, `price_desc`, `latest`, default: `latest`)
*   **Response (200 OK)**:
    ```json
    {
      "status": "success",
      "data": {
        "products": [
          {
            "id": 5,
            "name": "NVIDIA GeForce RTX 4070 Ti",
            "slug": "nvidia-rtx-4070-ti",
            "sku": "GPU-NV-4070TI",
            "retail_price": 74999.00,
            "category": "Graphics Cards",
            "brand": "NVIDIA",
            "image_url": "/uploads/products/rtx4070.jpg",
            "stock_status": "in_stock"
          }
        ],
        "pagination": {
          "current_page": 1,
          "total_pages": 4,
          "total_records": 38,
          "limit": 10
        }
      }
    }
    ```

#### 4. GET `/api/v1/products/{slug}`
*   **Authentication**: None
*   **Response (200 OK)**:
    ```json
    {
      "status": "success",
      "data": {
        "id": 5,
        "name": "NVIDIA GeForce RTX 4070 Ti",
        "slug": "nvidia-rtx-4070-ti",
        "sku": "GPU-NV-4070TI",
        "retail_price": 74999.00,
        "wholesale_price": 68000.00,
        "min_wholesale_qty": 5,
        "description": "Premium 12GB GDDR6X graphics card.",
        "images": [
          "/uploads/products/rtx4070.jpg",
          "/uploads/products/rtx4070_box.jpg"
        ],
        "stock": 14,
        "category": {
          "id": 3,
          "name": "Graphics Cards"
        },
        "brand": {
          "id": 1,
          "name": "NVIDIA"
        }
      }
    }
    ```

---

### Category C: Cart & Order checkout

#### 5. POST `/api/v1/cart`
*   **Authentication**: User JWT
*   **Validation Rules**:
    *   `product_id`: `required|integer|is_natural_no_zero`
    *   `quantity`: `required|integer|is_natural_no_zero`
*   **Request Payload**:
    ```json
    {
      "product_id": 5,
      "quantity": 2
    }
    ```
*   **Response (200 OK)**:
    ```json
    {
      "status": "success",
      "message": "Cart updated.",
      "data": {
        "cart_total_items": 3
      }
    }
    ```

#### 6. POST `/api/v1/orders/checkout`
*   **Authentication**: User JWT
*   **Validation Rules**:
    *   `address_id`: `required|integer`
    *   `payment_gateway`: `required|in_list[razorpay,phonepe,cod]`
*   **Request Payload**:
    ```json
    {
      "address_id": 4,
      "payment_gateway": "razorpay"
    }
    ```
*   **Response (201 Created)**:
    ```json
    {
      "status": "success",
      "message": "Order created. Complete payment to finalize.",
      "data": {
        "order_id": 204,
        "order_number": "HW-2026-0204",
        "amount_due": 149998.00,
        "razorpay_order_id": "order_Okf28sHjW29d"
      }
    }
    ```

---

### Category D: B2B Wholesale RFQ API

#### 7. POST `/api/v1/rfqs`
*   **Authentication**: Dealer JWT (User must be an approved wholesale customer)
*   **Validation Rules**:
    *   `items`: `required` (Array of items)
    *   `items.*.product_id`: `required|integer`
    *   `items.*.qty`: `required|integer|greater_than_equal_to[10]`
    *   `items.*.target_price`: `numeric|permit_empty`
*   **Request Payload**:
    ```json
    {
      "items": [
        {
          "product_id": 5,
          "qty": 20,
          "target_price": 65000.00
        }
      ]
    }
    ```
*   **Response (201 Created)**:
    ```json
    {
      "status": "success",
      "message": "Wholesale RFQ submitted for review.",
      "data": {
        "rfq_id": 12,
        "rfq_number": "RFQ-2026-0012",
        "status": "pending"
      }
    }
    ```

---

## 4. Architectural Mentoring: API Versioning & Input Sanitation

### How do Enterprise Companies Version APIs?
When you release code to production, customers start using it. If a year later you change the structure of the customer response fields, any mobile apps or third-party integrators will break immediately. This is why versioning is mandatory.
There are two primary methods:
1.  **URI Path Versioning (Recommended)**: Prefixing routes with `/api/v1/`.
    *   *Pros*: Clear, visible in code logs, easy to route inside web servers (Apache/Nginx).
    *   *Cons*: Changes the entire URL path when moving from v1 to v2.
2.  **Accept Header Versioning**: Specifying the version in headers: `Accept: application/vnd.hardware.v1+json`.
    *   *Pros*: Keeps URLs clean.
    *   *Cons*: Harder to debug, test, and document.
We will use **URI Path Versioning** because of its simplicity and clarity for junior engineers.

### Validation vs. Sanitation (Beginner Pitfall)
*   **Validation**: Checking if the incoming data matches the rules (e.g., checking if the email format is correct). If it fails, we reject it with a `422 Unprocessable` status code.
*   **Sanitation**: Stripping out unwanted characters (like HTML tags) to prevent security breaches like Cross-Site Scripting (XSS).
*   **Junior developer mistake**: Relying *only* on frontend validation. A malicious user can bypass your React checkout form and send raw POST requests containing harmful Javascript code directly to your backend API using Postman.
*   **The Rule**: **Never trust user input.** Always run server-side validations inside CodeIgniter Controllers before processing database write transactions.

---

## 5. Learning Notes

### What You Learned
*   Why building standardized API response wrappers is crucial for frontend integrations.
*   Mapping REST operations (CRUD) to standard HTTP methods and status codes.
*   Defining field-level database validation chains in PHP.
*   The concepts of API path versioning.
*   The difference between validating a datatype and sanitizing text strings.

### Why It Matters
This API contract guides Shreyash (Customer frontend) and Aditya (Admin panel) in structuring their Axios requests. It ensures Saurabh (Backend) builds Controllers that validate incoming packets and return errors in a reliable format.

### Interview Questions
1.  **Q**: What is the difference between a `PUT` request and a `PATCH` request in REST APIs?
    *   *Answer*: A `PUT` request is idempotent and replaces the *entire* resource representation with the payload provided. A `PATCH` request performs a *partial* update, modifying only the fields specified in the request body.
2.  **Q**: Why is `422 Unprocessable Entity` preferred over `400 Bad Request` for form validation errors?
    *   *Answer*: A `400 Bad Request` status indicates a syntax issue (such as malformed JSON syntax). A `422 Unprocessable Entity` status indicates that the request JSON structure was correct, but the business values inside violated validation rules (such as an email address already existing in the database).

### Mini Assignment
Write a JSON mock payload representing a `500 Internal Server Error` response containing a developer debug trace stack (visible only in development mode).

### Additional Reading
*   *RESTful Web APIs* by Leonard Richardson and Mike Amundsen.
*   RFC 7231: Hypertext Transfer Protocol (HTTP/1.1) Semantics and Content.
