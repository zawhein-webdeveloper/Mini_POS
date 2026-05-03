# Mini POS (Multi-User Order & Inventory System)

Monorepo layout:

```
mini-pos/
├── backend/    Laravel 13 API + Laravel Sanctum (Bearer tokens)
└── frontend/   Vue 3 + Vite SPA + Pinia + Axios + Vue Router
```

## Prerequisites

- PHP 8.3+ with extensions Laravel requires (`openssl`, `pdo`, `pdo_mysql`, etc.)
- MySQL 8+ (or compatible MariaDB) running locally or reachable on the network
- Composer
- Node.js 20+ (or current LTS) and npm

---

## Backend (Laravel API)

### Install (fresh project — matches this repo)

From `mini-pos`:

```bash
composer create-project laravel/laravel backend
cd backend
composer require laravel/sanctum
php artisan vendor:publish --provider="Laravel\\Sanctum\\SanctumServiceProvider"
```

Copy environment file and generate key:

```bash
copy .env.example .env   # Windows
# cp .env.example .env   # macOS/Linux

php artisan key:generate
```

Create a MySQL database and align `.env` (see `backend/.env.example` for `DB_*` keys). For example, in the MySQL client:

```sql
CREATE DATABASE minipos CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Run migrations and seed demo data:

```bash
php artisan migrate --seed
```

### Sanctum setup (already applied in this project)

1. **Package**: `composer require laravel/sanctum`
2. **Publish**: `php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider"` (config + `personal_access_tokens` migration)
3. **Migrate**: `php artisan migrate`
4. **User model**: use `Laravel\Sanctum\HasApiTokens`
5. **API routes**: protect routes with `auth:sanctum` middleware
6. **SPA / CORS**: this app uses **Bearer tokens** from the SPA (no cookie CSRF). Optional `.env` tuning:

```env
APP_URL=http://localhost:8000
FRONTEND_URL=http://localhost:5173
SANCTUM_STATEFUL_DOMAINS=localhost,localhost:5173,127.0.0.1,127.0.0.1:5173
```

### Run API server

```bash
cd backend
php artisan serve --host=127.0.0.1 --port=8000
```

API base URL: `http://localhost:8000/api`

### Demo credentials (from seeder)

| Field    | Value                  |
|----------|------------------------|
| Email    | `cashier@minipos.local` |
| Password | `password`              |

### API endpoints

| Method | URI | Auth | Description |
|--------|-----|------|-------------|
| POST | `/api/register` | No | Create user; returns same token payload as login |
| POST | `/api/login` | No | Returns Bearer token |
| POST | `/api/logout` | Yes (token) | Revokes current token |
| GET | `/api/products` | Yes | List products |
| POST | `/api/products` | Yes | Create product |
| GET | `/api/products/{id}` | Yes | Show one product |
| PUT/PATCH | `/api/products/{id}` | Yes | Update product |
| DELETE | `/api/products/{id}` | Yes | Delete product (blocked with 422 if it appears on any order) |
| GET | `/api/orders` | Yes | List current user’s orders (includes `items` + `product` per line) |
| GET | `/api/orders/{id}` | Yes | Show one order (403 if it belongs to another user) |
| POST | `/api/orders` | Yes | Create order |

**Register body example**

```json
{
  "name": "Jane Cashier",
  "email": "jane@example.com",
  "password": "SecretPassword1!",
  "password_confirmation": "SecretPassword1!"
}
```

**Product create/update body example**

```json
{
  "name": "Latte",
  "price": 4.2,
  "stock": 50
}
```

**Order body example**

```json
{
  "items": [
    { "product_id": 1, "quantity": 2 },
    { "product_id": 3, "quantity": 1 }
  ]
}
```

---

## Frontend (Vue 3 + Vite)

### Install (fresh project — matches this repo)

From `mini-pos`:

```bash
npm create vite@latest frontend -- --template vue
cd frontend
npm install
npm install pinia axios vue-router@4
```

### Axios base URL

Configured in `frontend/src/api/http.js`:

```text
http://localhost:8000/api
```

Bearer token is read from `localStorage` key `minipos_token` and sent as `Authorization: Bearer …`.

### Run dev server

```bash
cd frontend
npm run dev
```

Default Vite URL: `http://localhost:5173`

### Production build

```bash
cd frontend
npm run build
```

Preview (optional):

```bash
npm run preview
```

---

## Typical local workflow

1. Terminal A — API:

   ```bash
   cd mini-pos/backend
   php artisan serve --port=8000
   ```

2. Terminal B — SPA:

   ```bash
   cd mini-pos/frontend
   npm run dev
   ```

3. Open `http://localhost:5173`. You can **register** a new user or **sign in** with the demo user. Use **Sell** for cart checkout, **Products** for catalog CRUD, and **Orders** to see past orders and line items.

---

## Project highlights

- **Orders**: validated request (`StoreOrderRequest`), `OrderService` runs inside `DB::transaction`, locks rows where needed, snapshots line prices, decrements stock.
- **Auth**: Sanctum personal access tokens; `login` and `register` return `token` + `token_type: Bearer`.
- **Products**: `ProductController` uses `StoreProductRequest` / `UpdateProductRequest`; delete is refused when `order_items` reference the product.
- **Frontend**: Pinia stores `auth` and `cart`, router guards, `/login`, `/register`, `/dashboard` (POS), `/products` (CRUD), `/orders` (history with line items), loading and error states.
