# NEWS.MEDIA — News Media Platform

A modern editorial news media platform built with the **MERN** stack (MongoDB, Express, React, Node.js) and REST APIs.

---

## Core Features

1. **User Authentication** — Register, login, logout, and JWT authentication (`httpOnly` cookie + `Authorization: Bearer` header support).
2. **News Feed** — Latest news, trending news (ranked by views), and featured articles.
3. **Categories** — Browse and filter stories across `World`, `India`, `Politics`, `Business`, `Technology`, `Science`, `Sports`, `Entertainment`, and `Health`.
4. **Search** — Search articles by title, summary, keywords/tags, author, and category.
5. **Article Details** — Full article view with cover image, author, publication date, estimated read time, and view tracking.
6. **Admin Dashboard** — Role-protected REST endpoints and admin panel to create, edit, publish/unpublish, and delete articles.
7. **Responsive UI** — Mobile, tablet, and desktop layouts built with React and Vite.

---

## Tech Stack

- **Frontend:** React, React Router, Axios, Lucide Icons, Vite (`frontend/`)
- **Backend:** Node.js, Express.js, JWT (`jsonwebtoken`), `bcryptjs`, `cors`, `cookie-parser` (`server/`)
- **Database:** MongoDB & Mongoose (`server/src/models/`) with automatic in-memory fallback when `MONGO_URI` is not configured

---

## Project Structure

```text
news-media-platform/
├── frontend/                   # React + Vite client (port 5173)
│   └── src/
│       ├── components/         # Reader, admin, and common UI components
│       ├── context/            # Auth context
│       ├── hooks/              # Custom React hooks (useAuth, useArticles)
│       ├── layouts/            # Reader, Admin, and Auth layouts
│       ├── pages/              # Reader, Auth, Admin, and 404 pages
│       ├── routes/             # AppRoutes configuration
│       ├── services/           # Axios API client and service wrappers
│       └── styles/             # Global and responsive CSS
├── server/                     # Express REST API + MongoDB (port 5000)
│   ├── server.js               # Database connection & server entry point
│   ├── tests/api.test.js       # Node built-in API & schema tests
│   └── src/
│       ├── app.js              # Express middleware, routes & error handling
│       ├── config/             # Constants & MongoDB connection helper
│       ├── controllers/        # Auth & article request handlers
│       ├── data/               # Seed data & repositories (MongoDB + in-memory)
│       ├── middleware/         # JWT protect, requireAdmin & error middleware
│       ├── models/             # Mongoose User & Article schemas + indexes
│       ├── routes/             # /api/auth & /api/articles route definitions
│       └── utils/seed.js       # Database seeding script
└── package.json
```

---

## Getting Started

### Prerequisites

- **Node.js** v18+ (tested on v22)
- **MongoDB** (local MongoDB instance or MongoDB Atlas URI — optional for quick in-memory testing)

### 1. Install Dependencies

From the repository root:

```bash
npm install
cd frontend && npm install && cd ..
cd server && npm install && cd ..
```

### 2. Configure Environment & Seed Database

Copy `server/.env.example` to `server/.env` and update values as needed:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb://127.0.0.1:27017/news_media_platform
JWT_SECRET=change-this-to-a-strong-secret-in-production
JWT_EXPIRES_IN=7d
```

Seed initial users and sample articles into MongoDB:

```bash
cd server
npm run seed
# Optional: reset and re-seed collections
npm run seed -- --reset
```

> **Note:** If `MONGO_URI` is omitted in `server/.env`, the server starts in `in-memory` mode with preloaded sample data.

### 3. Run the Application

Open two terminals:

**Terminal 1 — Backend (`http://localhost:5000`):**
```bash
cd server
npm run dev
```

**Terminal 2 — Frontend (`http://localhost:5173`):**
```bash
cd frontend
npm run dev
```

### 4. Run Backend Tests

```bash
cd server
npm test
```

---

## REST API Reference

Base URL: `http://localhost:5000/api`

### Health
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/health` | Public | Server status and active storage mode (`mongodb` or `in-memory`) |

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/auth/register` | Public | Register a new reader account and issue JWT |
| `POST` | `/auth/login` | Public | Authenticate user and issue JWT |
| `POST` | `/auth/logout` | Public | Clear authentication cookie |
| `GET` | `/auth/me` | Protected | Get current authenticated user profile |

### Articles & Admin (`/api/articles`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/articles/categories` | Public | List supported news categories |
| `GET` | `/articles` | Public | Fetch published news (`sort=latest\|trending`, `featured=true`, `category`, `q`, `page`, `limit`) |
| `GET` | `/articles/:idOrSlug` | Public | Fetch full article details by ID or slug and increment views |
| `GET` | `/articles/admin/all` | Admin | List all published and draft articles with overview stats |
| `POST` | `/articles` | Admin | Create a new article (`Draft` or `Published`) |
| `PUT` | `/articles/:id` | Admin | Update article fields |
| `PATCH` | `/articles/:id/publish` | Admin | Publish or unpublish an article |
| `DELETE` | `/articles/:id` | Admin | Delete an article |

---

## Seeded Test Accounts

| Role | Email | Password |
|---|---|---|
| Admin | `admin@newsmedia.com` | `Admin@1234` |
| Reader | `reader@newsmedia.com` | `Reader@1234` |
