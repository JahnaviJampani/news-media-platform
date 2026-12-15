# NEWS.MEDIA

A simple News Media Platform built with the MERN stack (MongoDB, Express, React, Node.js).

## Features

- User authentication (Register, Login, Logout, JWT)
- Latest, trending, and featured news feeds
- Browse news by categories
- Search articles by title, keywords, and category
- Full article details page
- Responsive UI for mobile, tablet, and desktop

## Tech Stack

- **Frontend:** React, React Router, Axios, Vite
- **Backend:** Node.js, Express.js, JWT, bcryptjs
- **Database:** MongoDB, Mongoose

## How to Run

### 1. Install Dependencies

```bash
npm install
cd frontend && npm install && cd ..
cd server && npm install && cd ..
```

### 2. Configure Environment

Create `server/.env` from `server/.env.example`:

```env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb://127.0.0.1:27017/news_media_platform
JWT_SECRET=your-secret-key
```

Seed sample data (optional):

```bash
cd server
npm run seed
```

### 3. Start the Application

**Backend (`http://localhost:5000`):**
```bash
cd server
npm run dev
```

**Frontend (`http://localhost:5173`):**
```bash
cd frontend
npm run dev
```

These are the default demo credentials from the NEWS.MEDIA backend seed script:
Admin account(to access the admin dashboard that is usually confidential)
- Email: admin@newsmedia.com
- Password: Admin@1234
  
Reader account
- Email: reader@newsmedia.com
- Password: Reader@1234
