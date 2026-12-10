# Inkwell

A full-stack blogging platform where users can sign up, write posts, comment, and like. Built with React, Node.js, Express, and PostgreSQL.

> **Status:** Backend API complete. React frontend in progress.

## Features

- User signup and login with hashed passwords (bcrypt) and JWT authentication
- Create, read, update, and delete posts, with ownership checks enforced on the server
- Draft and published post status
- Comments, with deletion by the comment author, the post author, or an admin
- Likes (one per user per post, enforced by the database)
- Pagination and search on the post list
- Parameterized SQL queries, input validation, and consistent JSON error responses

## Tech Stack

| Layer     | Technology                              |
| --------- | --------------------------------------- |
| Frontend  | React (in progress)                     |
| Backend   | Node.js, Express                        |
| Database  | PostgreSQL                              |
| Auth      | JSON Web Tokens, bcrypt                 |

## Project Structure

```
inkwell/
├── client/          # React app
├── server/
│   └── src/
│       ├── config/       # database connection, schema.sql
│       ├── controllers/  # request handlers
│       ├── middleware/   # JWT auth
│       ├── models/       # shared database helpers
│       ├── routes/       # route definitions
│       ├── app.js        # Express app
│       └── server.js     # entry point
└── docs/            # ER diagram, API reference
```

## Database

![Database schema](docs/schema.png)

Six tables: `users`, `posts`, `comments`, `likes`, `tags`, and `post_tags`. The full SQL is in [`server/src/config/schema.sql`](server/src/config/schema.sql).

## Getting Started

### Prerequisites

- Node.js 18 or later
- PostgreSQL 14 or later

### Setup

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

### Environment Variables

| Variable       | Description                                   |
| -------------- | --------------------------------------------- |
| `PORT`         | Port the API listens on (default 5000)        |
| `DATABASE_URL` | PostgreSQL connection string                  |
| `JWT_SECRET`   | Long random string used to sign tokens        |

Check that the API is running: `GET http://localhost:5000/api/health`

## API Reference

See [docs/API.md](docs/API.md) for every endpoint with request and response examples.

## Roadmap

- [x] Database schema and ER diagram
- [x] Authentication (signup, login, protected routes)
- [x] Posts CRUD with ownership checks, pagination, and search
- [x] Comments and likes
- [ ] React frontend (responsive on all screen sizes)
- [ ] Tag filtering
- [ ] Deployment

## License

MIT
