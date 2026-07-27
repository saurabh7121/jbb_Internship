# Chapter 4: Development Environment Setup

Hello! In this chapter, we get our hands dirty setting up our computers. There is a famous joke in software development: *"But it works on my machine!"* 

To avoid this, we must build a unified, predictable environment. Since you have already installed **XAMPP** (which bundles Apache, MySQL, PHP), we have a great start. Now, let's configure it and install the remaining tools.

---

## 1. Environment Checklist & Why Each Tool is Needed

| Tool / Dependency | Requirement | Purpose | Importance |
| :--- | :--- | :--- | :--- |
| **PHP** | `v8.1.x` or `v8.2.x` | Execution runtime for CodeIgniter 4. | **Required**. CI4 requires PHP 8.1+ to use modern syntax features. |
| **Node.js** | `v18.x` or `v20.x` (LTS) | Runtime engine for compiling React.js. | **Required**. Needed to build Javascript assets. |
| **npm** | `v9.x` or `v10.x` | Package manager for React libraries. | **Required**. Manages frontend dependencies. |
| **Composer** | `v2.x` | Dependency manager for PHP backend. | **Required**. Downloads CodeIgniter libraries. |
| **Git** | `Latest` | Distributed version control. | **Required**. Team code integration and branching. |
| **VS Code** | `Latest` | Integrated Development Editor (IDE). | **Recommended**. Offers extension hooks for autocompletion. |
| **Postman / Bruno** | `Latest` | REST Client to test backend API endpoints. | **Required**. Lets Saurabh test endpoints without frontend UI. |
| **React DevTools** | `Browser Extension` | Inspect state/props in browser console. | **Recommended**. Speeds up UI debugging. |

---

## 2. Setting Up XAMPP & PHP Configurations

CodeIgniter 4 has specific PHP configuration demands. Let's make sure they are active in XAMPP.

### Step 1: Open and Edit `php.ini`
1.  Open the **XAMPP Control Panel**.
2.  Click the **Config** button next to Apache, and select **PHP (php.ini)**.
3.  Search for the following lines (using `Ctrl + F`) and make sure they are **uncommented** (remove the leading semicolon `;`):

```ini
extension=curl
extension=gd
extension=intl
extension=mbstring
extension=openssl
extension=pdo_mysql
extension=mysqli
```

### Mentoring Moment: Why are these PHP extensions needed?
*   `intl`: Handles internationalization formatting. CodeIgniter 4 will fail to boot without it.
*   `gd`: An image manipulation library. Siddhesh needs this for validating, crop-sizing, and watermarking graphics cards images before saving.
*   `mbstring`: Multi-Byte string operations. Crucial for handling international text inputs.
*   `pdo_mysql` / `mysqli`: Interface extensions that allow PHP code to talk to MySQL databases.

### Step 2: Configure System Environment Variables (Windows)
To run PHP commands directly from your PowerShell terminal (e.g. using CodeIgniter CLI command `php spark`), Windows must know where PHP is installed.
1.  Open Windows Search, search for **Edit the system environment variables**, and open it.
2.  Click **Environment Variables** at the bottom.
3.  Under *System variables*, select **Path** and click **Edit**.
4.  Click **New** and append your XAMPP PHP path (usually `C:\xampp\php`).
5.  Click **OK** on all screens.
6.  Restart your terminal and run:
    ```powershell
    php -v
    ```
    *(If it displays PHP 8.x, success!)*

---

## 3. Configuring Apache Virtual Host (Clean URLs)

By default, XAMPP expects you to access projects at `http://localhost/JbbIntern/backend/public/`. This is long and causes issues with CORS (Cross-Origin Resource Sharing) headers during development. Let's create a local mock domain: `http://api.hardware.local`.

### Step 1: Edit Apache hosts file
1.  Open Notepad **as Administrator**.
2.  Open `C:\Windows\System32\drivers\etc\hosts`.
3.  Append this line at the bottom:
    ```text
    127.0.0.1  api.hardware.local
    ```
4.  Save the file. Now, typing `api.hardware.local` in your browser will route internally to your machine.

### Step 2: Configure VirtualHost in Apache
1.  In XAMPP, open `C:\xampp\apache\conf\extra\httpd-vhosts.conf`.
2.  Append the following blocks:

```apache
<VirtualHost *:80>
    DocumentRoot "C:/xampp/htdocs"
    ServerName localhost
</VirtualHost>

<VirtualHost *:80>
    DocumentRoot "C:/Users/Sau/Desktop/Projects/JbbIntern/backend/public"
    ServerName api.hardware.local
    <Directory "C:/Users/Sau/Desktop/Projects/JbbIntern/backend/public">
        Options Indexes FollowSymLinks MultiViews
        AllowOverride All
        Require all granted
    </Directory>
</VirtualHost>
```
3.  Restart Apache via the XAMPP Control Panel. Now, your CodeIgniter REST API is served directly at `http://api.hardware.local/`!

---

## 4. VS Code Extensions Checklist

Install these to turn VS Code into a powerful IDE:
1.  **PHP Intelephense**: Offers type-hints, auto-imports, and formatting for PHP.
2.  **Tailwind CSS IntelliSense**: Autocompletes styling class names.
3.  **ESLint & Prettier**: Enforces coding guidelines and autoformats code on save.
4.  **Thunder Client** or **Bruno extension**: Rest testing dashboard inside VS Code itself.

---

## 5. Architectural Mentoring: CORS (Cross-Origin Resource Sharing)

One of the most common issues junior developers encounter when decoupling frontend and backend is: **CORS Error** (indicated by red console messages in the browser).

### What is CORS?
CORS is a web browser security feature called **Same-Origin Policy**.
If your React frontend runs at `http://localhost:5173`, and attempts to fetch products from your PHP backend running at `http://api.hardware.local`, the browser notices they have different origins (different host names or port numbers).
To protect users from malicious script hijacking, the browser blocks the React application from reading the backend's response *unless the backend explicitly sends a header saying: "Hey browser, I trust React!"*

### How do we solve CORS?
*   **The Wrong Way (Beginner Mistake)**: Using a browser extension that disables CORS. This only fixes it on *your* computer; when the site goes live, it will break for customers.
*   **The Right Way (Industry Best Practice)**: Setting the correct headers on our CodeIgniter backend:
    ```http
    Access-Control-Allow-Origin: http://localhost:5173
    Access-Control-Allow-Headers: Content-Type, Authorization
    Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS
    ```
    We will build a custom CodeIgniter filter (middleware) in Chapter 7 to handle this automatically for all incoming requests.

---

## 6. Learning Notes

### What You Learned
*   How to configure PHP modules inside the Apache configurations (`php.ini`).
*   Configuring a local machine's `hosts` file to mock production domains.
*   Mapping directory pathways to Apache VirtualHosts.
*   The root cause of Cross-Origin Resource Sharing (CORS) security barriers.

### Why It Matters
A consistent environment setup prevents deployment mismatches. If Saurabh (Backend) does not enable `intl` or `gd`, the CLI database seeder will throw exceptions. If CORS is not addressed at the host level, Shreyash cannot fetch products for the frontend layout.

### Interview Questions
1.  **Q**: What is the difference between Composer and npm?
    *   *Answer*: Composer is the dependency package manager for PHP applications, reading from a registry called Packagist. `npm` (Node Package Manager) is the package manager for Javascript/Node runtimes, pulling assets from the npm registry.
2.  **Q**: Why do web browsers send an HTTP `OPTIONS` request before sending a POST or PUT request to a different server?
    *   *Answer*: This is called a **Preflight Request**. The browser sends `OPTIONS` to see if the server permits cross-origin requests. If the server replies with valid CORS headers, the browser immediately sends the actual `POST` or `PUT` data payload.

### Mini Assignment
Configure your XAMPP system, verify that you can run `composer --version` and `node -v` from your terminal, and create a mock host called `admin.hardware.local` that resolves to a dummy index file on your system.

### Additional Reading
*   MDN Web Docs: Cross-Origin Resource Sharing (CORS).
*   CodeIgniter 4 Official Docs: System Requirements & Installation.
