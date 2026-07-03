# E-Commerce Backend

Node.js + Express + MySQL (Sequelize) + JWT Auth + Stripe backend for an e-commerce website.

## Setup Instructions

### 1. Install dependencies
```bash
cd backend
npm install
```

### 2. Create MySQL database
```sql
CREATE DATABASE ecommerce_db;
```

### 3. Configure environment variables
Copy `.env.example` to `.env` and fill in your own values:
```bash
cp .env.example .env
```

Then edit `.env`:
- `DB_PASSWORD` → your MySQL password
- `JWT_SECRET` → any random long string
- `STRIPE_SECRET_KEY` → get from https://dashboard.stripe.com/test/apikeys

**Never commit your real `.env` file to GitHub** — it's already excluded via `.gitignore`.

### 4. Run the server
```bash
npm run dev
```

Server runs at `http://localhost:5000`. Tables are created automatically on first run.

## API Endpoints (so far)
| Method | Endpoint            | Description       |
|--------|----------------------|--------------------|
| POST   | /api/auth/signup     | Register new user |
| POST   | /api/auth/login      | Login user         |

More endpoints (products, cart, orders, payments) coming in next steps.

## Tech Stack
- Node.js + Express
- MySQL + Sequelize ORM
- JWT authentication
- bcrypt password hashing
- Stripe (test mode) for payments
