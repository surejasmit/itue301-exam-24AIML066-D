# SwiftParcel

A full-stack courier booking and parcel tracking system built with **React (Vite)**, **Node.js + Express**, **MongoDB + Mongoose**, **JWT + bcrypt**, **`node-cache`**, and **Node `EventEmitter`**.

---

## Prerequisites

- **Node.js** (v18 or later) and **npm**
- **MongoDB Atlas** cluster (or a local MongoDB instance)
- **Git** and **Postman** / **Thunder Client** (for API verification)

---

## MongoDB Atlas Setup

1. Create a free cluster in [MongoDB Atlas](https://www.mongodb.com/atlas) and create a database user with read/write permissions.
2. Under **Network Access**, add your current IP address (or `0.0.0.0/0` for temporary exam/lab testing) to the **IP Allowlist**.
3. Copy your Atlas connection string (`mongodb+srv://<username>:<password>@<cluster-url>/swiftparcel?retryWrites=true&w=majority`).
4. Create `backend/.env` from `backend/.env.example` and paste your Atlas connection string into `MONGO_URI` along with a strong `JWT_SECRET` (never commit `backend/.env`).
5. Populate the initial hubs and test user accounts by running the seed script from `backend/`:
   ```bash
   cd backend
   node seed.js
   ```

---

## Backend Run Steps

```bash
cd backend
npm install
cp .env.example .env   # On Windows PowerShell: Copy-Item .env.example .env
# Edit backend/.env with your MONGO_URI, JWT_SECRET, and PORT=5000
node seed.js
npm start              # Runs: node server.js
```

The API listens on `http://localhost:5000` (health check: `GET /api/health`).

---

## Frontend Run Steps

```bash
cd frontend
npm install
cp .env.example .env   # On Windows PowerShell: Copy-Item .env.example .env
# Confirm frontend/.env contains: VITE_API_URL=http://localhost:5000/api/v1
npm run dev
```

Open the Vite dev URL shown in the terminal (typically `http://localhost:5173`).

---

## Seeded Test Accounts & Hubs

Running `node seed.js` inserts 4 hubs (Mumbai, Pune, Ahmedabad operational; Vadodara `isOperational: false`) and creates these accounts if they do not already exist:

| Role | Email | Password | Notes |
| :--- | :--- | :--- | :--- |
| `agent` | `agent@swiftparcel.com` | `Agent@123` | Can toggle hub status and advance parcel lifecycle |
| `customer` | `customer@swiftparcel.com` | `Customer@123` | Can book, view, and cancel own `booked` parcels |

---

## API Endpoints (`/api/v1`)

| # | Method & Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| 1 | `POST /api/v1/auth/register` | Public | Registers a new user (always sets `role: 'customer'`, hashes password with `bcrypt`, returns `201`) |
| 2 | `POST /api/v1/auth/login` | Public | Verifies credentials and returns a 1-hour JWT `{ id, role }` + user profile (`401` on mismatch) |
| 3 | `GET /api/v1/hubs` | Public | Returns all hubs; served from `node-cache` (`hubs:all`, `stdTTL: 60`) with `X-Cache: HIT/MISS` |
| 4 | `PATCH /api/v1/hubs/:id` | Agent | Toggles `isOperational` on a hub and invalidates `cache.del('hubs:all')` (`404` if missing) |
| 5 | `POST /api/v1/parcels` | Customer | Validates body, checks operational hub, computes charge server-side, emits `parcel-booked`, returns `201` |
| 6 | `GET /api/v1/parcels/my` | Customer | Returns logged-in customer's parcels sorted newest-first with populated `originHubId` (`name`, `city`) |
| 7 | `PATCH /api/v1/parcels/:id/cancel` | Owner | Cancels own parcel (`403` if not owner) only when `status === 'booked'` (`400` otherwise) |
| 8 | `PATCH /api/v1/parcels/:id/status` | Agent | Advances parcel strictly one step forward: `booked -> in-transit -> out-for-delivery -> delivered` |

---

## Richardson Maturity Model Level

**Level 2 (Resources + HTTP Verbs + Status Codes)**

SwiftParcel models domain entities using resource-oriented URIs (`/auth`, `/hubs`, `/parcels`) combined with appropriate HTTP methods (`GET`, `POST`, `PATCH`) for distinct actions. It returns accurate semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), stopping before Level 3 because responses do not embed HATEOAS hypermedia control links.

---

## Frontend Bundle Size Evidence (`React.lazy`)

| Build Mode | Main JS Chunk (`index-*.js`) | Lazy Chunk (`AgentPanel-*.js`) | Total JS / Observation |
| :--- | :--- | :--- | :--- |
| Before lazy loading | `___ kB` (gzip: `___ kB`) | `None` | `___ kB` |
| After lazy loading | `___ kB` (gzip: `___ kB`) | `___ kB` (gzip: `___ kB`) | `___ kB` |

---

## Hub Cache Timing Evidence (`GET /api/v1/hubs`)

| Run | `X-Cache` Header | Response Time (ms) | Notes |
| :--- | :--- | :--- | :--- |
| 1 | `MISS` | `___` | Cold request (queries MongoDB) |
| 2 | `MISS` | `___` | After `PATCH /api/v1/hubs/:id` cache invalidation |
| 3 | `MISS` | `___` | After second `PATCH /api/v1/hubs/:id` cache invalidation |
| 4 | `HIT` | `___` | Served from `node-cache` memory |
| 5 | `HIT` | `___` | Served from `node-cache` memory |
| 6 | `HIT` | `___` | Served from `node-cache` memory |
| **Average** | **MISS vs HIT** | **`___ ms` vs `___ ms`** | **Speedup: `___x`** |

*Interpretation:* [Fill in 1 sentence comparing your measured average `MISS` latency from MongoDB against your average `HIT` latency from `node-cache` and confirming fresh reads after `PATCH` invalidation.]

---

## Horizontal Scaling Analysis

If SwiftParcel runs across multiple Express instances behind a load balancer, both `node-cache` and Node's in-process `EventEmitter` break because they live inside each instance's local RAM: invalidating `hubs:all` on Instance A leaves stale hub data cached on Instances B and C, and any pending `EventEmitter` notification job is lost if that process restarts. To scale reliably, replace `node-cache` with a shared external store like **Redis** so every instance reads and invalidates the same cache key, and replace `EventEmitter` with a durable message queue such as **RabbitMQ**, **Kafka**, or **BullMQ** processed by background workers. Externalizing both cache state and asynchronous jobs keeps the API tier **stateless**, allowing any server instance to handle any request identically.
