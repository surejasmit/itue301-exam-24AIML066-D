# Full-Stack Starter Template

A modular, topic-independent full-stack web development starter built with **React + Vite**, **Node.js + Express**, and **Neon Serverless PostgreSQL**.

Designed as a clean foundation that can be rapidly adapted to any resource domain by updating the database schema, validation rules, API endpoints, and UI labels.

---

## Tech Stack

- **Frontend:** React, Vite, JavaScript (ES6+), React Router DOM, Axios, Modular CSS3
- **Backend:** Node.js, Express.js, `pg`, `dotenv`, `cors`
- **Database:** PostgreSQL (Neon Serverless PostgreSQL with SSL)

---

## Folder Structure

```text
.
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js                 # pg Pool, SSL setup, query helper, testConnection
│   │   │   └── env.js                # Environment variable loading and flags
│   │   ├── controllers/
│   │   │   └── itemController.js     # HTTP request/response handlers
│   │   ├── database/
│   │   │   └── initDB.js             # CREATE TABLE IF NOT EXISTS initialization
│   │   ├── middleware/
│   │   │   ├── errorMiddleware.js    # Centralized Express error handler
│   │   │   ├── notFoundMiddleware.js # 404 route handler
│   │   │   └── validateMiddleware.js # Request body & param validation middleware
│   │   ├── repositories/
│   │   │   └── itemRepository.js     # Parameterized SQL queries
│   │   ├── routes/
│   │   │   ├── index.js              # API router (/api/health, /api/items)
│   │   │   └── itemRoutes.js         # CRUD routes for /api/items
│   │   ├── services/
│   │   │   └── itemService.js        # Business logic layer
│   │   ├── utils/
│   │   │   ├── ApiError.js           # Operational HTTP error class
│   │   │   ├── asyncHandler.js       # Async wrapper forwarding errors to Express
│   │   │   └── responseFormatter.js  # Standardized JSON response helper
│   │   ├── validators/
│   │   │   └── itemValidator.js      # Payload validation and sanitization
│   │   ├── app.js                    # Express app configuration
│   │   └── server.js                 # HTTP server startup and graceful shutdown
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   │   ├── icons/
│   │   │   └── images/
│   │   ├── components/
│   │   │   ├── common/               # Loading, ErrorMessage, ResourceForm
│   │   │   ├── layout/               # Navbar, Sidebar, Footer
│   │   │   └── ui/                   # Button, Input, Card, Table
│   │   ├── context/                  # AppProvider & context definition
│   │   ├── hooks/                    # useApp, useItems
│   │   ├── layouts/                  # MainLayout
│   │   ├── pages/                    # Home, Dashboard, NotFound
│   │   ├── routes/                   # AppRoutes
│   │   ├── services/                 # Axios instance & itemService
│   │   ├── styles/                   # variables.css, global.css, layout.css, components.css
│   │   ├── utils/                    # Formatting helpers
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── .gitignore
├── package.json
└── README.md
```

---

## Installation

Install dependencies for both `backend` and `frontend` from the project root:

```bash
npm run install:all
```

Or install each workspace individually:

```bash
cd backend && npm install
cd ../frontend && npm install
```

---

## Neon PostgreSQL Setup

1. Create or open your project in the [Neon Console](https://console.neon.tech/).
2. Copy your PostgreSQL connection string (`DATABASE_URL`), which looks like:
   ```text
   postgresql://USER:PASSWORD@ep-xxxxxx.region.aws.neon.tech/neondb?sslmode=require
   ```
3. Create `backend/.env` from `backend/.env.example` and paste your `DATABASE_URL`.
4. Initialize the database table (also runs automatically on backend startup when configured):
   ```bash
   npm run db:init
   ```

`backend/src/config/db.js` automatically enables SSL (`ssl: { rejectUnauthorized: false }`) for Neon / remote PostgreSQL connections and keeps credentials strictly on the backend.

---

## Environment Variables

### Backend (`backend/.env`)

Copy `backend/.env.example` to `backend/.env`:

| Variable | Description | Example |
| --- | --- | --- |
| `PORT` | Port for the Express API server | `5000` |
| `NODE_ENV` | Runtime environment (`development` or `production`) | `development` |
| `CLIENT_URL` | Allowed frontend origin(s) for CORS | `http://localhost:5173` |
| `DATABASE_URL` | Neon PostgreSQL connection string | `postgresql://user:pass@host.neon.tech/db?sslmode=require` |

### Frontend (`frontend/.env`)

Copy `frontend/.env.example` to `frontend/.env`:

| Variable | Description | Example |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Base URL for backend API requests | `http://localhost:5000/api` |

---

## Running the Application

### Start Both Servers Together (from root)

```bash
npm run dev
```

### Start Individually

Backend (with `nodemon`):

```bash
npm run dev:backend
# or inside backend/: npm run dev
```

Frontend (Vite dev server):

```bash
npm run dev:frontend
# or inside frontend/: npm run dev
```

Default URLs:
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000`
- Health Check: `http://localhost:5000/api/health`

---

## API Documentation

Base URL: `http://localhost:5000/api`

### Health Check

- **GET `/api/health`**  
  Returns server uptime and Neon PostgreSQL connection status.

### Generic Resource CRUD (`/api/items`)

| Method | Endpoint | Description | Status Codes |
| --- | --- | --- | --- |
| `GET` | `/api/items` | List all items (supports `?search=`, `?category=`, `?status=`) | `200`, `503` |
| `GET` | `/api/items/:id` | Fetch a single item by ID | `200`, `400`, `404` |
| `POST` | `/api/items` | Create a new item | `201`, `400` |
| `PUT` | `/api/items/:id` | Update an existing item | `200`, `400`, `404` |
| `DELETE` | `/api/items/:id` | Delete an item | `200`, `400`, `404` |

#### Sample Request Body (`POST /api/items` & `PUT /api/items/:id`)

```json
{
  "title": "Sample Resource",
  "description": "Optional summary notes",
  "category": "General",
  "status": "active"
}
```

Valid `status` values: `active`, `pending`, `archived`.

---

## Customizing for Any Assigned Topic

Follow these steps to adapt the generic `Item` module to your assigned domain:

1. **Branding & Theme**
   - Update `DEFAULT_APP_CONFIG` in `frontend/src/context/AppContext.jsx` (`appName`, `appSubtitle`, `resourceSingular`, `resourcePlural`).
   - Update the document `<title>` in `frontend/index.html`.
   - Adjust colors, fonts, and spacing tokens in `frontend/src/styles/variables.css`.

2. **Database Schema (`backend/src/database/initDB.js`)**
   - Rename `items` or add domain-specific columns inside `CREATE TABLE IF NOT EXISTS`.
   - Run `npm run db:init` (or recreate the table in Neon if modifying an existing table).

3. **Backend Layers**
   - **Validator:** Update field checks in `backend/src/validators/itemValidator.js`.
   - **Repository:** Update SQL queries (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) in `backend/src/repositories/itemRepository.js` using parameterized `$1, $2, ...` placeholders.
   - **Service & Controller:** Adjust business rules in `backend/src/services/itemService.js` and handlers in `backend/src/controllers/itemController.js`.
   - **Routes:** Rename or add endpoints in `backend/src/routes/itemRoutes.js` and register them in `backend/src/routes/index.js`.

4. **Frontend CRUD & Pages**
   - Update API functions in `frontend/src/services/itemService.js`.
   - Update form inputs and validation in `frontend/src/components/common/ResourceForm.jsx`.
   - Update table columns and filters in `frontend/src/pages/Dashboard.jsx`.
   - Add any additional pages in `frontend/src/pages/` and register routes in `frontend/src/routes/AppRoutes.jsx` and navigation links in `Navbar.jsx` / `Sidebar.jsx`.
