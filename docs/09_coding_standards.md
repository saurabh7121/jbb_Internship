# Chapter 9: Software Design & Coding Standards

Hello! In this chapter, we outline our code style, architectural principles, and collaboration rules. 

Junior developers focus on writing code that *computers* can understand. Senior developers focus on writing code that *other developers* can understand. Since Saurabh, Aditya, Shreyash, and Siddhesh are co-developing this repository, consistency in styling and design patterns is crucial. Let's study how code should be designed.

---

## 1. PHP Coding Standards (PSR-12)

We strictly follow the **PSR-12 (PHP Standard Recommendation)** styling specification. Some key rules include:

*   **File layout**: Opening PHP tag must be `<?php`. Namespace definitions must be followed by a blank line.
*   **Casing**: PHP keywords must be in lowercase (e.g. `true`, `false`, `null`). Class names must be **PascalCase**, method names must be **camelCase**, and constants must be **UPPERCASE_WITH_UNDERSCORES**.
*   **Braces**: Opening braces for classes and methods must go on the **next line**. Opening braces for control structures (e.g., `if`, `foreach`, `while`) must go on the **same line**.
*   **Spacing**: Indent using exactly **4 spaces** (do not use raw tabs). Line length should be kept under 120 characters.

```php
<?php

namespace App\Controllers; // PSR-4 Namespace declaration

use App\Models\ProductModel; // Use statements

class ProductController extends BaseController
{
    // Class brace on new line
    public function updatePrice(int $id, float $newPrice): bool
    {
        // Method brace on new line
        if ($newPrice <= 0) { // If brace on same line
            return false;
        }

        return true;
    }
}
```

---

## 2. SOLID Principles with PHP Examples

SOLID represents the five fundamental design principles of object-oriented software engineering. Let's study them with practical examples:

### 1. Single Responsibility Principle (SRP)
*   **Definition**: A class should have only one reason to change.
*   **Bad Example**: A `ProductModel` class that queries database records and also generates PDF invoice files.
*   **Good Example**: Split into `ProductModel` (database operations only) and `InvoicePdfService` (PDF formatting operations only).

### 2. Open/Closed Principle (OCP)
*   **Definition**: Software entities (classes, modules) should be open for extension, but closed for modification.
*   **Bad Example**: Having an `OrderPayment` class containing an `if/else` block checking: `if ($gateway === 'razorpay') { ... } elseif ($gateway === 'phonepe') { ... }`. Every time we add a new payment gateway, we must modify the core code of this class.
*   **Good Example**: Define a `PaymentGatewayInterface` with a `charge()` method. Create concrete implementations (e.g. `RazorpayGateway`, `PhonePeGateway`). The checkout logic interacts with the interface, allowing you to add new gateways without modifying the checkout class code.

```php
interface PaymentGatewayInterface {
    public function process(float $amount): bool;
}

class RazorpayGateway implements PaymentGatewayInterface {
    public function process(float $amount): bool {
        // Razorpay logic
        return true;
    }
}
```

### 3. Liskov Substitution Principle (LSP)
*   **Definition**: Objects of a superclass should be replaceable with objects of its subclasses without breaking the application.
*   **Bad Example**: A subclass `WholesaleCustomer` inheriting from `Customer`, but throwing a `NotSupportedException` when a standard method like `addToWishlist()` is called because wholesalers don't use wishlists.
*   **Good Example**: Avoid forced inheritance. Keep methods general, or split them into targeted interfaces.

### 4. Interface Segregation Principle (ISP)
*   **Definition**: A client should never be forced to implement interfaces they do not use.
*   **Bad Example**: An interface `UserOperationsInterface` declaring `login()`, `register()`, `deleteProduct()`, and `viewFinancialReports()`. A standard customer class implementing this interface is forced to write empty methods for `deleteProduct()` and `viewFinancialReports()`.
*   **Good Example**: Split into small, focused interfaces: `AuthenticatableInterface`, `CatalogManageableInterface`, and `ReportAuditableInterface`.

### 5. Dependency Inversion Principle (DIP)
*   **Definition**: Depend upon abstractions (interfaces), not concrete implementations.
*   **Bad Example**: Instantiating a class directly inside a controller constructor:
    ```php
    class OrderController {
        private $gateway;
        public function __construct() {
            $this->gateway = new RazorpayGateway(); // Direct dependency coupling!
        }
    }
    ```
*   **Good Example**: Pass the interface dependency via Constructor Injection (Dependency Injection):
    ```php
    class OrderController {
        private $gateway;
        public function __construct(PaymentGatewayInterface $gateway) {
            $this->gateway = $gateway; // Decoupled!
        }
    }
    ```

---

## 3. Clean Code Guidelines (DRY, KISS, YAGNI)

*   **DRY (Don't Repeat Yourself)**: If you copy and paste a block of code more than twice, extract it into a reusable helper method or class.
*   **KISS (Keep It Simple, Stupid)**: Write simple, readable code rather than overly complex solutions. Avoid nested, deep `if/else` statements. Use **Guard Clauses** instead:
    ```php
    // Bad Nesting
    public function checkStock($product) {
        if ($product) {
            if ($product->inStock) {
                return true;
            }
        }
        return false;
    }

    // Good Guard Clause (Flat structure)
    public function checkStock($product) {
        if (!$product) return false;
        return $product->inStock;
    }
    ```
*   **YAGNI (You Aren't Gonna Need It)**: Do not write code for future requirements that are not currently planned. Do not build an entire automated email scheduler system if the current requirement is just to send a simple confirmation email.

---

## 4. Collaborative Git Workflow

To coordinate work without conflicts, the team will follow this workflow:

```mermaid
gitGraph
    commit id: "Initial Commit"
    branch develop
    checkout develop
    commit id: "Setup Workspace"
    branch feature/catalog-api
    checkout feature/catalog-api
    commit id: "Add product model"
    commit id: "Add search controller"
    checkout develop
    merge feature/catalog-api
    branch bugfix/cors-fix
    checkout bugfix/cors-fix
    commit id: "Add CORS headers"
    checkout develop
    merge bugfix/cors-fix
    branch release/v1.0
    checkout release/v1.0
    commit id: "Bump version v1.0"
    checkout main
    merge release/v1.0 tag: "v1.0.0"
```

### Git Branch Naming Conventions
*   `feature/<name>`: For new feature development (e.g. `feature/wholesale-rfq`).
*   `bugfix/<name>`: For fixing bugs in develop branch (e.g. `bugfix/cart-decimals`).
*   `hotfix/<name>`: For critical patches directly in main/production branch.

### Git Commit Standards (Conventional Commits)
Every commit message must follow this format:
```
type(scope): description
```
Allowed types:
*   `feat`: A new feature (e.g., `feat(auth): add JWT login endpoint`).
*   `fix`: A bug fix (e.g., `fix(catalog): repair empty category array returns`).
*   `docs`: Documentation changes (e.g., `docs(readme): update setup guidelines`).
*   `refactor`: Code changes that neither fix a bug nor add a feature.
*   `chore`: Tool updates or package additions (e.g., `chore(deps): update composer packages`).

---

## 5. Learning Notes

### What You Learned
*   Using PHP styling specifications (PSR-12).
*   Applying the five SOLID design principles.
*   Keeping code readable using Guard Clauses (KISS).
*   Configuring collaborative Git branching and Conventional Commits.

### Why It Matters
Enforcing these rules ensures that Shreyash's JS modules match the formatting guidelines of Aditya's admin dashboards. It also guarantees that Saurabh writes backend services that are easy to test.

### Interview Questions
1.  **Q**: Explain Liskov Substitution Principle (LSP) in simple terms.
    *   *Answer*: LSP states that a subclass should inherit and override methods in a way that doesn't change the behavior expected by classes using the parent type. If a program works with a class `Bird`, it should also work with a subclass `Duck`. If subclassing a bird as `Ostrich` breaks because ostriches can't fly, it violates LSP.
2.  **Q**: Why is `YAGNI` important in agile startup development?
    *   *Answer*: YAGNI saves time and reduces technical debt. Writing code for speculative requirements increases the codebase's complexity and maintenance cost before those features are actually needed or validated by users.

### Mini Assignment
Refactor a block of highly nested, deep-indented logic from a project you have built into a clean, flat format using guard clauses.

### Additional Reading
*   *Clean Code: A Handbook of Agile Software Craftsmanship* by Robert C. Martin (Uncle Bob).
*   PHP-FIG: PSR-12 Extended Coding Style Guide.
