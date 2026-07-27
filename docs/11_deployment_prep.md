# Chapter 11: Deployment & Server Readiness

Hello! In this chapter, we prepare to release our custom e-commerce system to the real world. 

Getting a site running on a local XAMPP host is only 80% of the battle. Deployment is where the system meets raw public traffic, web scrapers, security scanners, and search indexers. A production server must be fast, secure, and reliable under load. Let's study how professionals configure servers for launch.

---

## 1. Production Mode Checklist (CI_ENVIRONMENT)

The most important step before copying files to a live hosting environment is: **Turn off development debug flags.**

*   **Why?** In development, if an SQL database query fails, CodeIgniter displays a nice debug screen showing the exact database table names, database username, server directory file paths, and the exact lines of code that failed. If this is visible in production, it is a goldmine for hackers.
*   **The Action**: In your production `.env` file, configure the application environment to **`production`**:
    ```env
    CI_ENVIRONMENT = production
    ```
    This disables the CodeIgniter debug toolbar and logs errors to private log files instead of displaying them in the browser.

---

## 2. Hardening Apache for Production

To deploy on a standard VPS or shared hosting server running Apache, create a `.htaccess` file inside the root directory to implement these configurations:

```apache
# 1. Disable Directory Listing
Options -Indexes

# 2. Enable Rewrite Engine for Clean URL Redirections
RewriteEngine On
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^(.*)$ index.php/$1 [L]

# 3. Enable GZIP compression to save user bandwidth
<IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE text/plain
    AddOutputFilterByType DEFLATE text/html
    AddOutputFilterByType DEFLATE text/xml
    AddOutputFilterByType DEFLATE text/css
    AddOutputFilterByType DEFLATE application/xml
    AddOutputFilterByType DEFLATE application/xhtml+xml
    AddOutputFilterByType DEFLATE application/rss+xml
    AddOutputFilterByType DEFLATE application/javascript
    AddOutputFilterByType DEFLATE application/x-javascript
</IfModule>
```
*   `Options -Indexes`: Prevents directory listing. Without this, if a user navigates to `http://yourdomain.com/uploads/`, Apache will list every file in that directory.
*   `mod_deflate.c`: Compresses text files (like CSS and Javascript bundles) on the server before sending them to the browser, reducing initial page load times by up to 70%.

---

## 3. Database Backup Automation

Hardware store stock changes constantly. We must backup our database tables regularly.

### The Cron Job Backup Script
We create a cron job script on our server to run a MySQL dump at 2:00 AM every night:
```bash
#!/bin/bash
# Backup script path: /home/ubuntu/backups/db_backup.sh

BACKUP_DIR="/home/ubuntu/backups/data"
DB_NAME="hardware_db"
DB_USER="production_user"
DB_PASS="SecureProdPassword777"
DATE=$(date +%Y-%m-%d_%H%M%S)

# Execute mysql dump
mysqldump -u $DB_USER -p$DB_PASS $DB_NAME | gzip > $BACKUP_DIR/backup_$DATE.sql.gz

# Delete backups older than 30 days to free disk space
find $BACKUP_DIR -type f -name "*.sql.gz" -mtime +30 -exec rm {} \;
```
*   **Best Practice**: Never save backups *only* on the active web server. If the server's hard drive crashes, you lose both the live site and the backups. Set up a hook script to copy the backup file to offsite storage (like AWS S3 or a secondary server) immediately after creation.

---

## 4. Performance & Caching Enhancements

To support hundreds of concurrent buyers during sales events, we must optimize PHP and MySQL performance.

### A. Enable PHP OPcache
Standard PHP reads code files from disk, compiles them into binary opcode, and executes them for *every single request*. This is highly CPU-intensive.
*   **The Solution**: Turn on **OPcache** in your server's `php.ini`. OPcache stores precompiled byte-code in the server's RAM, so PHP can execute requests instantly without reading files from disk.
    ```ini
    opcache.enable=1
    opcache.memory_consumption=128
    opcache.interned_strings_buffer=8
    opcache.max_accelerated_files=10000
    ```

### B. Redis Query Caching
For operations that do not change frequently (like category lists, brand descriptions, and static products), query caching prevents database stress.
*   **The Flow**:
    ```mermaid
    graph LR
        A[API Controller] -->|1. Check Cache| B{Redis Key Exists?}
        B -->|Yes| C[Return cached JSON]
        B -->|No| D[Query MySQL Database]
        D --> E[Save output in Redis for 1 Hour]
        E --> F[Return data response]
    ```
*   When an admin updates a product, we clear its Redis key so customers see the updated price on their next visit.

---

## 5. Deployment Preparation Checklist

Run through this checklist before launching your application:
*   [ ] Configure `CI_ENVIRONMENT = production` in `.env`.
*   [ ] Update the base URL (`app.baseURL`) to use `https://` with a valid SSL/TLS certificate.
*   [ ] Change all default database passwords and API key credentials (Razorpay, SMTP Mailers) to production-level secrets.
*   [ ] Verify the directory permissions of the `/writable` and `/uploads` folders are set to `775` or `777` on Linux hosts.
*   [ ] Verify that `.htaccess` restricts access to files with sensitive extensions (like `.env` and `.git`).
*   [ ] Check that OPcache is enabled in the production PHP configuration.
*   [ ] Confirm the backup cron job script is active and exporting offsite.

---

## 6. Learning Notes

### What You Learned
*   Why disabling PHP debug reporting screens is a primary launch task.
*   Blocking directory sweeps using Apache `.htaccess` parameters.
*   Configuring automated MySQL backup cron jobs.
*   Activating PHP OPcache parameters to reduce server response overhead.
*   Using in-memory key-value databases (Redis) to cache database query outputs.

### Why It Matters
A complete deployment blueprint protects our servers from configuration exposures and ensures Shreyash's clients experience fast loading speeds.

### Interview Questions
1.  **Q**: What is the difference between PHP OPcache and Redis caching?
    *   *Answer*: OPcache caches the precompiled PHP script code execution pathways in memory so the PHP compiler doesn't have to parse script text files for every request. Redis is an external database used to cache application data (such as SQL query arrays or login tokens) to prevent hitting the primary relational database (MySQL) repeatedly.
2.  **Q**: Why should we restrict direct root login access to our MySQL database inside production server environments?
    *   *Answer*: The root user has complete control over the entire database server (including deleting other databases). If the web application's `.env` credentials are leaked or compromised, using root access gives attackers complete control. Instead, we create a dedicated user that has access *only* to the specific e-commerce database, and limit their permissions to `SELECT`, `INSERT`, `UPDATE`, and `DELETE` commands.

### Mini Assignment
Write a basic cron schedule line that runs a backup script at 12:00 AM every Sunday.

### Additional Reading
*   AWS Whitepapers: Web Application Hosting in the Cloud.
*   CodeIgniter 4 Deployment Documentation guidelines.
