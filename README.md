# SweetBite — Bakery & Café Web Application

A full-stack MERN bakery storefront and admin management web application for **SweetBite** (cakes, pastries, muffins, donuts, croissants, tarts, and coffee).

## Tech Stack

- **Frontend:** React 19, Vite, React Router, Tailwind CSS v4, Axios, Lucide React
- **Backend:** Node.js, Express 5, MongoDB with Mongoose

## Project Structure

```text
SweetBite/
├── Backend/
│   ├── config/          # MongoDB connection & .env loader
│   ├── controllers/     # Route controllers (auth, products, orders, reviews, requests)
│   ├── data/            # Seed dataset (seedData.json)
│   ├── middleware/      # Auth & admin middleware
│   ├── models/          # Mongoose schemas
│   ├── routes/          # Express API routes
│   ├── utils/           # Password hashing & JWT helpers
│   ├── .env.example
│   ├── seed.js          # Seeds menu products & sample review into MongoDB
│   └── server.js        # Express server entrypoint
└── Frontend/
    ├── public/          # Static assets and section images (public/images/)
    ├── src/             # React pages, components, layouts, context, and API client
    ├── .env.example
    └── vite.config.js
```

## Features

- **Storefront:** Hero showcase, Our Story section, category-filtered bakery menu, customer reviews + add review modal, custom cake request form with image upload, and contact form.
- **Shopping Cart & Checkout:** Persistent slide-over cart drawer, full cart page, checkout with saved shipping details, and order history + cancellation tracking under **My Orders**.
- **Admin Portal (`/admin`):** Manage bakery products (add/edit/delete with automatic image compression), customer orders, custom cake requests, customer reviews, and contact messages.

## Local Setup

### Prerequisites

- Node.js (v18+ recommended)
- MongoDB running locally (or a MongoDB Atlas connection string)

### 1. Backend Setup

```bash
cd Backend
npm install
```

Create a `.env` file in `Backend/` from `.env.example`:

```bash
cp .env.example .env
```

Update `Backend/.env` as needed (`PORT`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`). Then seed the bakery menu into MongoDB and start the backend:

```bash
npm run seed
npm run dev
```

*(Optional: run `node seed.js --reset` to reset and re-seed the `products` and `reviews` collections.)*

### 2. Frontend Setup

Open a second terminal:

```bash
cd Frontend
npm install
```

Create a `.env` file in `Frontend/` from `.env.example`:

```bash
cp .env.example .env
```

Start the frontend dev server:

```bash
npm run dev
```

- **Frontend:** `http://localhost:5173`
- **Backend API:** `http://localhost:3000`

## Useful Scripts

- **Backend:** `npm run dev`, `npm start`, `npm run seed`
- **Frontend:** `npm run dev`, `npm run build`, `npm run lint`, `npm run preview`

## API Endpoints Overview

- `GET /` — Health check
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/profile`
- `GET /api/products`, `GET /api/products/:id`, `POST /api/products`, `PUT /api/products/:id`, `DELETE /api/products/:id`
- `POST /api/orders`, `GET /api/orders/myorders`, `GET /api/orders`, `PUT /api/orders/:id/status`, `PUT /api/orders/:id/cancel`
- `GET /api/reviews`, `POST /api/reviews`, `DELETE /api/reviews/:id`
- `POST /api/requests/custom-cake`, `GET /api/requests/my-custom-cakes`, `PUT /api/requests/custom-cake/:id/cancel`, `GET /api/requests/custom-cake`, `PUT /api/requests/custom-cake/:id/status`, `DELETE /api/requests/custom-cake/:id`, `POST /api/requests/contact`, `GET /api/requests/contact`
