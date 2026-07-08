# Routesync Enhanced Run Guide

Routesync is now a complete FSD + DBMS MERN project:

- Frontend: Vite, React, Tailwind CSS, Zustand, Framer Motion, React Leaflet
- Backend: Express, Mongoose, MongoDB with persistent JSON fallback
- DBMS entities: users, restaurants, drivers, orders, payments, driver task queues
- Demo login: `demo@routesync.app` / `password123`

## Run Locally

Terminal 1:

```bash
cd backend
npm install
npm start
```

Terminal 2:

```bash
cd frontend
npm install
npm run dev -- --host 127.0.0.1 --port 5173
```

Open:

```text
http://127.0.0.1:5173
```

## Database

By default, the API tries MongoDB at:

```text
mongodb://localhost:27017/routesync
```

If MongoDB is not available, it automatically uses:

```text
backend/data/routesync-demo.json
```

That fallback keeps the project working during demos, but MongoDB is still the primary DBMS path.

## Useful Scripts

```bash
cd backend && npm run seed
cd frontend && npm run build
```

## Further Upgrade Suggestions

1. Add JWT refresh-token authentication and role-based permissions for user, driver, and admin.
2. Add MongoDB indexes on `Order.status`, `Order.createdAt`, `Driver.status`, and `Restaurant.location`.
3. Use MongoDB geospatial queries for nearest drivers/restaurants.
4. Add Socket.IO for real-time driver location, order status, and payment updates.
5. Add Razorpay/Stripe test-mode checkout instead of simulated payments.
6. Add Vitest + React Testing Library for frontend flows and Supertest for API endpoints.
7. Add an admin analytics dashboard for revenue, demand zones, cancellation rate, and driver utilization.
8. Add PWA offline support for tracking and driver task queues.
