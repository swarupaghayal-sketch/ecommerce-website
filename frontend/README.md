# E-Commerce Frontend

React frontend for the e-commerce website — product browsing, filtering, cart, and Stripe checkout.

## Setup Instructions

### 1. Install dependencies
```bash
cd frontend
npm install
```

### 2. Configure environment variables
```bash
cp .env.example .env
```
Edit `.env`:
- `REACT_APP_API_URL` → your backend URL (default `http://localhost:5000/api`)
- `REACT_APP_STRIPE_PUBLISHABLE_KEY` → get from https://dashboard.stripe.com/test/apikeys (the **publishable** key, starts with `pk_test_`)

### 3. Run the app
```bash
npm start
```
Opens at `http://localhost:3000`. Make sure the backend server is running too.

## Test Payment
Use Stripe's test card: `4242 4242 4242 4242`, any future expiry date, any CVC.

## Pages
- `/` — Product listing with search, category, and price filters
- `/product/:id` — Product detail
- `/login`, `/signup` — Auth
- `/cart` — Cart management
- `/checkout` — Stripe payment
- `/orders` — Order history

## Deploying (free hosting)
Works great on **Netlify** or **Vercel**:
1. Push this project to GitHub
2. Connect the repo on Netlify/Vercel
3. Set build command: `npm run build`, publish directory: `build`
4. Add the same environment variables in the hosting dashboard settings
