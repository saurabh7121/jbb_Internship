# Silicon Nexus - Production Deployment Guide

This guide outlines the build compilation, environmental hardening, and web server configurations required to transition Silicon Nexus to a staging or production hosting environment.

---

## 📦 1. Frontend Production Compilation

Vite bundles and optimizes React assets into a lightweight static folder (`dist/`) suitable for static hosts or Apache directory roots.

### Compilation Command:
Run the following script in the `frontend` folder:
```bash
npm run build
```

This generates a optimized bundle in the `frontend/dist/` folder:
*   `index.html`: Bootstraps the Single Page Application (SPA).
*   `assets/`: Houses gzipped CSS modules and chunks of split JS components.

---

## 🌐 2. Web Server Configuration (Apache SPA Rewrite)

Because React utilizes a browser-based history API for routing (`BrowserRouter`), direct hits or browser page refreshes on subroutes (e.g. `/catalog`, `/admin`, `/cart`) will result in Apache returning `404 Not Found`.

To resolve this, create a `.htaccess` file inside the root of your public html folder (where the built `index.html` is placed):

### Apache Routing Rewrite Rule (`.htaccess`):
```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  
  # If the requested path is a real file or directory, serve it directly
  RewriteCond %{REQUEST_FILENAME} -f [OR]
  RewriteCond %{REQUEST_FILENAME} -d
  RewriteRule ^ - [L]
  
  # Redirect all other URL requests to the index.html fallback
  RewriteRule ^ index.html [L]
</IfModule>
```

---

## 🔒 3. Backend Production Hardening Checklist

Transitioning the CodeIgniter 4 API framework to production requires securing configurations inside `backend/.env`.

### Production `.env` Guidelines:

1.  **Transition Environment to Production**:
    Set the environment flag so that PHP debugging panels and detailed traces are disabled (preventing server path exposures during runtime exceptions):
    ```ini
    CI_ENVIRONMENT = production
    ```

2.  **Define Static Base URL**:
    Configure the exact root domain name pointing to the public folder:
    ```ini
    app.baseURL = 'https://api.yourdomain.com/'
    ```

3.  **Rotate JWT Secret Key**:
    Change the JWT secret key to a cryptographically random string (minimum 256 bits). You can generate one via terminal:
    ```bash
    openssl rand -base64 32
    ```
    And configure it:
    ```ini
    JWT_SECRET_KEY = [YOUR_NEW_SECURE_RANDOM_SECRET_KEY]
    ```

4.  **CORS White-listing**:
    In production, edit `app/Filters/CorsFilter.php` to replace the wildcard `Access-Control-Allow-Origin: *` with your specific frontend domain:
    ```php
    ->setHeader('Access-Control-Allow-Origin', 'https://www.yourdomain.com')
    ```
