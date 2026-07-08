# RouteSync

A full-stack MERN application for combined food/ride pickup, live delivery tracking, driver task management, and QR-based order handoff — built as a Full Stack Development + DBMS project.

## Features

- **Live delivery tracking** with an interactive map (React Leaflet + Leaflet Routing Machine)
- **Driver dashboard** for managing active task queues and order status
- **QR code handoff** flow for verifying order pickup/delivery
- **Simulated payment** flow for checkout
- **Auth flow** — sign up / login with a demo account for quick testing
- **MongoDB-backed data layer** with automatic fallback to a persistent JSON store when MongoDB isn't available (handy for demos without a DB running)

## Tech Stack

| Layer     | Technology                                                                 |
|-----------|-----------------------------------------------------------------------------|
| Frontend  | React, Vite, Tailwind CSS, Zustand, Framer Motion, React Router, React Leaflet |
| Backend   | Node.js, Express, Mongoose                                                  |
| Database  | MongoDB (with JSON-file fallback for offline demos)                        |

## Folder Structure

```text
routesync-enhanced/
├── backend/           Express API, Mongoose models, seed script
│   └── src/
│       ├── models/    User, Driver, Restaurant, Order
│       ├── connection.js
│       └── seed.js
├── frontend/          Vite + React app
│   └── src/
│       ├── components/   InteractiveMap, ThemeToggle
│       ├── pages/         Home, Login, SignUp, DriverDashboard, LiveTracking, Payment, Handoff
│       └── store/         Zustand state
├── RUN_GUIDE.md        Setup notes, DB details, and future roadmap
└── README.md
```

## Getting Started

**Backend**

```bash
cd backend
npm install
npm start
```

**Frontend** (in a separate terminal)

```bash
cd frontend
npm install
npm run dev -- --host 127.0.0.1 --port 5173
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173).

**Demo login**

```text
demo@routesync.app
password123
```

See [RUN_GUIDE.md](./RUN_GUIDE.md) for database configuration and planned upgrades (JWT auth, Socket.IO real-time tracking, payment gateway integration, and more).

## License

This project is licensed under the MIT License — see [LICENSE](./LICENSE) for details.
