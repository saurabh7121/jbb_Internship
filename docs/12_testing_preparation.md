# Chapter 12: Testing & Debugging Preparation

Hello! In this final chapter, we cover **Testing & Debugging Preparation**. 

Many junior developers write a block of code and immediately dump it on the QA team or frontend developers to test. This wastes a lot of time. As a professional developer, you should always test your own code manually before pushing it to the main repository. 

Let's walk through how to configure testing tools, inspect data, and debug common errors.

---

## 1. Essential Testing & Inspection Tools

To test our decoupled frontend and backend systems, keep these tools open:

1.  **Postman or Bruno (REST Clients)**: Used to construct HTTP requests with custom payloads, query params, headers, and access tokens to test APIs.
2.  **Browser Developer Tools (Chrome/Edge/Firefox DevTools)**:
    *   *Console tab*: Displays frontend execution logs and Javascript exceptions.
    *   *Network tab*: Inspects raw API requests, request payloads, response payloads, cookies, and response times.
3.  **MySQL Database Viewers (phpMyAdmin / MySQL Workbench)**: Used to verify that API actions (like checkouts) have updated database values correctly.
4.  **Log File Tailers**: Tools or commands to monitor CodeIgniter's log files in real-time.

---

## 2. Setting Up Postman for E-Commerce API Testing

Using Postman effectively requires organizing requests into **Collections** and configuring **Environment Variables**. This prevents you from having to type `Authorization: Bearer <token>` manually for every single API request.

### Step 1: Configure Environment Variables
Create a new environment in Postman and define these variables:
*   `base_url`: `http://api.hardware.local/api/v1`
*   `access_token`: *(Leave blank initially; we will populate this automatically)*

### Step 2: Automate JWT Variable Sync (Postman Scripting)
We can write a script to automatically extract the login JWT and save it to our variables:
1.  Create a `POST` request inside your Postman collection pointing to: `{{base_url}}/auth/login`.
2.  Navigate to the **Scripts -> Post-response** tab (in older versions, called **Tests** tab) and add the following Javascript:

```javascript
// Postman Post-response script
if (pm.response.code === 200) {
    var jsonData = pm.response.json();
    if (jsonData.data && jsonData.data.access_token) {
        pm.environment.set("access_token", jsonData.data.access_token);
        console.log("Access Token updated in variables!");
    }
}
```
3.  For all other requests inside the collection (e.g. `GET {{base_url}}/customer/orders`), go to the **Authorization** tab, select **Bearer Token**, and input `{{access_token}}`.
4.  Now, when you log in, Postman will update your access token automatically for all other requests!

---

## 3. How to Verify Database State Changes

Never assume a query worked just because the API returned `200 OK`. Always verify the changes in MySQL.

### Database Verification Flow
When testing the **Order Checkout API**:
1.  **Step 1: Check inventory counts before request**:
    ```sql
    SELECT stock_qty FROM inventory WHERE product_id = 5; -- (e.g., records 12 units)
    ```
2.  **Step 2: Run checkout API request via Postman**.
3.  **Step 3: Check inventory counts after request**:
    ```sql
    SELECT stock_qty FROM inventory WHERE product_id = 5; -- Verify it now records 10 units (if quantity was 2)
    ```
4.  **Step 4: Check if the order was created correctly**:
    ```sql
    SELECT * FROM orders WHERE customer_id = 14 ORDER BY created_at DESC LIMIT 1;
    ```
5.  **Step 5: Check if the order line items match**:
    ```sql
    SELECT * FROM order_items WHERE order_id = <new_order_id>;
    ```

---

## 4. Inspecting Network Requests in DevTools

When Shreyash (Frontend) connects React to Saurabh's (Backend) API, issues can occur. To troubleshoot them, open the browser and press `F12` to open DevTools.

```
React App (localhost:5173) ──[HTTP Request]──> DevTools Network Tab ──> CodeIgniter API (api.hardware.local)
```

### Checking HTTP payload data in Network tab:
1.  Go to the **Network** tab in DevTools.
2.  Perform the action in your React app (e.g., click "Register").
3.  Find the fetch request (e.g. `register`) in the list and click it.
4.  **Check Headers**: Verify that the Request URL is correct and the Authorization header contains the JWT.
5.  **Check Payload**: Check the JSON format of the data React sent to the API.
6.  **Check Preview / Response**: Look at the exact JSON response returned by the backend server. If the server returned a validation error, the details will be shown here.

---

## 5. Troubleshooting Common E-Commerce Errors

Here is a troubleshooting reference sheet for common development errors:

### Error A: "HTTP 500 Internal Server Error"
*   **What it means**: The backend PHP server crashed.
*   **How to debug**:
    1.  Open `backend/writable/logs/`.
    2.  Open the latest log file (named like `log-YYYY-MM-DD.php`).
    3.  Scroll to the bottom to find the exception stack trace. It will tell you the exact file path and line number that crashed, and the error message (e.g., `Call to a member function getRow() on null`).

### Error B: "CORS Header 'Access-Control-Allow-Origin' Missing"
*   **What it means**: The browser blocked the React application because your backend server did not send authorization headers.
*   **How to debug**: Verify that your `CorsFilter` middleware is active in `app/Config/Filters.php` and runs on all incoming routes.

### Error C: "SQLSTATE[23000]: Integrity constraint violation"
*   **What it means**: You attempted to run a database insert or update that violates database key relations (e.g., inserting an order item referencing a `product_id` that does not exist).
*   **How to debug**: Check your transaction sequence. Make sure you are creating parent records (like `orders`) and retrieving their insert IDs *before* inserting dependent child records (like `order_items`).

---

## 6. Learning Notes

### What You Learned
*   Automating token updates inside Rest testing environments (Postman/Bruno).
*   Verifying database changes using SQL queries.
*   Reading network transactions using browser developer tools.
*   Troubleshooting HTTP errors, CORS errors, and database constraint errors.

### Why It Matters
A solid testing framework prevents code failures from reaching production. It gives Saurabh, Shreyash, and Siddhesh the tools they need to debug API integrations quickly.

### Interview Questions
1.  **Q**: If an API returns an HTTP `429 Too Many Requests` status, what does it mean and how should a React app handle it?
    *   *Answer*: A `429` status indicates that the client has sent too many requests in a given amount of time and has hit the rate limit. The React app should display a friendly alert asking the user to wait, and block further requests until the limit resets.
2.  **Q**: Why is inspecting the network tab preferred over reading console logs when debugging API integrations?
    *   *Answer*: The network tab displays the raw, unformatted HTTP packets (including headers, cookies, and payloads) exactly as they are sent over the network. Console logs are generated by developer code and may omit details like CORS headers or cookie flags.

### Mini Assignment
Create a Postman collection containing two requests: `Login` and `Get Products`. Write a post-response script in `Login` to save the authentication token as an environment variable, and check if it is included in the header of the `Get Products` request.

### Additional Reading
*   Postman Documentation: Using Variables and Scripts.
*   Chrome DevTools Network Reference Guide.
