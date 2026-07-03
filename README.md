# E-Commerce Website — Full Stack Project

A complete e-commerce website with product browsing, cart, checkout, user authentication, product filtering, and Stripe payment integration.

**Stack:** React + Node.js/Express + MySQL (Sequelize) + JWT Auth + Stripe

## Project Structure
```
ecommerce-project/
├── backend/     → Node.js/Express API + MySQL database
└── frontend/    → React app
```

## Quick Start

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env   # then fill in your MySQL password, JWT secret, Stripe secret key
npm run dev
```
Runs at `http://localhost:5000`.

### 2. Frontend
```bash
cd frontend
npm install
cp .env.example .env   # then fill in your Stripe publishable key
npm start
```
Runs at `http://localhost:3000`.

See `backend/README.md` and `frontend/README.md` for full details.

## Features
- ✅ User signup/login (JWT authentication)
- ✅ Browse products with search, category, and price filters
- ✅ Add to cart, update quantity, remove items
- ✅ Checkout with real Stripe payment (test mode)
- ✅ Order history
- ✅ Admin-only routes for managing products/categories

## Uploading to GitHub
Both `backend/` and `frontend/` have their own `.gitignore` so `node_modules` and `.env` (your real secrets) are never uploaded. Only `.env.example` (safe template) goes to GitHub.

```bash
git init
git add .
git commit -m "Initial commit - full e-commerce project"
git branch -M main
git remote add origin <your-github-repo-url>
git push -u origin main
```

## Deployment
- **Frontend** → Netlify / Vercel (free)
- **Backend** → Render / Railway (free tier)
- **Database** → Railway MySQL / Clever Cloud MySQL (free tier)

Remember to set the same environment variables (DB credentials, JWT secret, Stripe keys) in your hosting provider's dashboard.
