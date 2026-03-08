# Crypto Portfolio Tracker

Full stack Crypto Portfolio Tracker with:

- React frontend for signup/login, holdings management, and P/L dashboard
- Node.js + Express backend with JWT authentication and holdings CRUD APIs
- MongoDB + Mongoose for users and holdings
- CoinGecko integration for real-time USD prices via the simple price endpoint

## Project Structure

```
.
├── backend
│   ├── config
│   ├── controllers
│   ├── middleware
│   ├── models
│   ├── routes
│   ├── utils
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend
│   ├── src
│   │   ├── api
│   │   ├── components
│   │   ├── context
│   │   ├── pages
│   │   ├── utils
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## Backend API Endpoints

- `POST /api/users/signup` - Register user
- `POST /api/users/login` - Authenticate and return JWT
- `GET /api/holdings` - Get all holdings for authenticated user
- `POST /api/holdings` - Create a holding
- `PUT /api/holdings/:id` - Update a holding
- `DELETE /api/holdings/:id` - Delete a holding
- `GET /api/prices?symbols=btc,eth` - Fetch real-time prices from CoinGecko

## Holding Model Fields

Each holding includes:

- `userId`
- `coinId`
- `coinName`
- `symbol`
- `amount`
- `buyPrice`
- `dateBought`

## Local Setup

## 1. Start MongoDB

Make sure MongoDB is running locally (or use MongoDB Atlas and set `MONGO_URI` accordingly).

## 2. Setup and run backend

```bash
cd backend
npm install
cp .env.example .env
```

Update `.env` values if needed:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/crypto_portfolio
JWT_SECRET=replace_with_strong_secret
COINGECKO_BASE_URL=https://api.coingecko.com/api/v3
```

Run backend:

```bash
npm run dev
```

## 3. Setup and run frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Vite runs at `http://localhost:5173` and proxies `/api` to `http://localhost:5000`.

## Frontend Features

- Signup and login pages
- JWT auth persisted in local storage
- Protected dashboard route
- Add/edit/delete holdings
- Holdings table with:
  - buy price
  - current price
  - invested value
  - current value
  - per-holding profit/loss
- Portfolio summary totals and P/L %

## Notes

- Price route uses CoinGecko simple price API:
  - `GET /api/prices?symbols=btc,eth`
- Symbol mapping is handled in backend utility `backend/utils/symbolMap.js`
- You can pass either known symbols (`btc`) or direct CoinGecko IDs (`bitcoin`)
