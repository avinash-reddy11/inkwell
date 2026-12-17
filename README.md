# Inkwell

A full-stack blogging platform where users can sign up, write posts, comment, and like. Built with React, Node.js, Express, and PostgreSQL, and deployed on Vercel and Neon.

**Live demo:** https://inkwell-mpeq-nu.vercel.app

> The database sleeps when idle, so the first request after a quiet period can take a few seconds.

![Home page](docs/home.png)

## Features

- User signup and login with hashed passwords (bcrypt) and JWT authentication
- Create, read, update, and delete posts, with ownership checks enforced on the server
- Draft and published post status in the API
- Comments, which can be deleted by the comment author, the post author, or an admin
- Likes (one per user per post, enforced by the database)
- Search and pagination on the post list, with the state kept in the URL
- Responsive, mobile-first interface
- Parameterized SQL queries, input validation, rate limiting on login and signup, security headers, and consistent JSON error responses

## Screenshots

| Post page | Editor |
| --- | --- |
| ![Post page](docs/post.png) | ![Editor](docs/editor.png) |

<img src="docs/mobile.png" alt="Mobile view" width="300" />

## Tech Stack

| Layer          | Technology                                   |
| -------------- | -------------------------------------------- |
| Frontend       | React, Vite, React Router                    |
| Backend        | Node.js, Express                             |
| Database       | PostgreSQL                                   |
| Auth           | JSON Web Tokens, bcryptjs                    |
| Security       | helmet, CORS allow-list, express-rate-limit  |
| Hosting        | Vercel (frontend and API), Neon (PostgreSQL) |

## Project Structure

```
inkwell/
├── client/               # React app
│   └── src/
│       ├── components/   # Navbar, PostCard, Pagination, Comments, ProtectedRoute
│       ├── context/      # AuthContext
│       ├── hooks/        # useDocumentTitle
│       ├── pages/        # Home, PostPage, PostEditor, Login, Signup, NotFound
│       ├── services/     # API helper
│       └── utils/
├── server/
│   └── src/
│       ├── config/       # database connection, schema.sql
│       ├── controllers/  # request handlers
│       ├── middleware/   # auth, optional auth
│       ├── models/       # shared database helpers
│       ├── routes/       # route definitions
│       ├── app.js        # Express app
│       └── server.js     # entry point
└── docs/                 # ER diagram, API reference, screenshots
```

## Database

![Database schema](docs/schema.png)

Six tables: `users`, `posts`, `comments`, `likes`, `tags`, and `post_tags`. The full SQL is in [`server/src/config/schema.sql`](server/src/config/schema.sql).

## Getting Started

### Prerequisites

- Node.js 18 or later
- PostgreSQL 14 or later

### Run the API

```bash
# 1. Clone the repository
git clone https://github.com/avinash-reddy11/inkwell.git
cd inkwell/server

# 2. Install dependencies
npm install

# 3. Create the database and load the schema
createdb inkwell
psql -d inkwell -f src/config/schema.sql

# 4. Configure environment variables
cp .env.example .env
# then edit .env with your values

# 5. Start the development server
npm run dev
```

### Run the client

```bash
cd ../client
npm install
npm run dev
```

The client runs at http://localhost:5173 and forwards `/api` requests to the API on port 5000.

### Environment Variables

**Server (`server/.env`)**

| Variable       | Description                                              |
| -------------- | -------------------------------------------------------- |
| `PORT`         | Port the API listens on (default 5000)                   |
| `DATABASE_URL` | PostgreSQL connection string                             |
| `JWT_SECRET`   | Long random string used to sign tokens                   |
| `CLIENT_URL`   | Frontend address allowed by CORS                         |
| `NODE_ENV`     | Set to `production` when deployed                        |

**Client (build-time, set on the hosting platform)**

| Variable       | Description                                                       |
| -------------- | ----------------------------------------------------------------- |
| `VITE_API_URL` | Address of the deployed API, with no trailing slash and no `/api` |

Check that the API is running: `GET http://localhost:5000/api/health`

## API Reference

See [docs/API.md](docs/API.md) for every endpoint with request and response examples.

## Deployment

- **Database:** Neon (PostgreSQL), schema loaded with `psql`
- **API:** a Vercel project with the root directory set to `server`
- **Frontend:** a second Vercel project with the root directory set to `client`
- Merging to `main` redeploys both projects automatically

## Roadmap

- [x] Database schema and ER diagram
- [x] Authentication (signup, login, protected routes)
- [x] Posts CRUD with ownership checks, pagination, and search
- [x] Comments and likes
- [x] React frontend, responsive on all screen sizes
- [x] Deployment
- [ ] Tag filtering
- [ ] Drafts management page
- [ ] Markdown support in posts
- [ ] Automated tests

## License

MIT
