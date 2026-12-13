# Inkwell API Reference

Base URL (local): `http://localhost:5000/api`

All request and response bodies are JSON. Errors always use this shape:

```json
{ "error": "Human-readable message" }
```

## Authentication

Protected endpoints need a token in the `Authorization` header:

```
Authorization: Bearer <token>
```

Tokens come from signup or login and expire after 7 days.

## Endpoints

| Method | Endpoint                      | Auth | Description                               |
| ------ | ----------------------------- | ---- | ----------------------------------------- |
| GET    | `/health`                     | No   | Check API and database connection         |
| POST   | `/auth/signup`                | No   | Create an account                         |
| POST   | `/auth/login`                 | No   | Log in and receive a token                |
| GET    | `/auth/me`                    | Yes  | Get the current user                      |
| GET    | `/posts`                      | No   | List published posts (paginated, search)  |
| GET    | `/posts/:slug`                | No   | Get one published post by slug            |
| POST   | `/posts`                      | Yes  | Create a post                             |
| PUT    | `/posts/:id`                  | Yes  | Update a post (author or admin)           |
| DELETE | `/posts/:id`                  | Yes  | Delete a post (author or admin)           |
| GET    | `/posts/:postId/comments`     | No   | List comments on a post                   |
| POST   | `/posts/:postId/comments`     | Yes  | Add a comment                             |
| DELETE | `/comments/:id`               | Yes  | Delete a comment (see rules below)        |
| POST   | `/posts/:postId/like`         | Yes  | Like a post                               |
| DELETE | `/posts/:postId/like`         | Yes  | Remove your like                          |

## Auth

### POST /auth/signup

Request:
```json
{ "username": "avinash", "email": "a@test.com", "password": "password123" }
```

Response `201`:
```json
{
  "user": { "id": 1, "username": "avinash", "email": "a@test.com", "role": "user" },
  "token": "<jwt>"
}
```

Errors: `400` missing fields or password shorter than 8 characters, `409` username or email already in use.

### POST /auth/login

Request:
```json
{ "email": "a@test.com", "password": "password123" }
```

Response `200`: same shape as signup.

Errors: `400` missing fields, `401` invalid email or password.

### GET /auth/me

Response `200`:
```json
{ "user": { "id": 1, "username": "avinash", "email": "a@test.com", "role": "user", "created_at": "..." } }
```

Errors: `401` missing, invalid, or expired token.

## Posts

### GET /posts

Query parameters:

| Parameter | Default | Description                                        |
| --------- | ------- | -------------------------------------------------- |
| `page`    | 1       | Page number                                        |
| `limit`   | 10      | Posts per page (maximum 50)                        |
| `search`  | none    | Matches against title and content, case-insensitive |

Response `200`:
```json
{
  "posts": [
    {
      "id": 1,
      "title": "My First Post",
      "slug": "my-first-post-lq3x9a",
      "excerpt": "First 200 characters of the content...",
      "created_at": "...",
      "author": "avinash",
      "like_count": 3,
      "comment_count": 2
    }
  ],
  "page": 1,
  "limit": 10,
  "total": 1
}
```

### GET /posts/:slug

Send the `Authorization` header if you're logged in. It's optional, but without it `liked` is always `false`.

Response `200`:
```json
{
  "post": {
    "id": 1, "author_id": 1, "title": "My First Post", "slug": "my-first-post-lq3x9a",
    "content": "Full content...", "created_at": "...", "updated_at": "...",
    "author": "avinash", "like_count": 3, "liked": false
  }
}
```

Errors: `404` post not found or not published.

### POST /posts

Request:
```json
{ "title": "My First Post", "content": "Hello from Inkwell!", "status": "published" }
```

`status` is optional (`draft` or `published`, default `published`). The slug is generated from the title.

Response `201`: `{ "post": { ... } }`

Errors: `400` title or content missing, `401` not logged in.

### PUT /posts/:id

Send any of `title`, `content`, or `status`. Omitted fields stay unchanged. The slug never changes, so shared links keep working.

Response `200`: `{ "post": { ... } }`

Errors: `400` invalid id, `401` not logged in, `403` not the author or an admin, `404` post not found.

### DELETE /posts/:id

Response `204` with no body. Comments and likes on the post are deleted with it.

Errors: `401`, `403`, `404` as above.

## Comments

### GET /posts/:postId/comments

Response `200`:
```json
{
  "comments": [
    { "id": 1, "content": "Nice post!", "created_at": "...", "user_id": 2, "author": "bob" }
  ]
}
```

### POST /posts/:postId/comments

Request:
```json
{ "content": "Nice post!" }
```

Content must not be empty and must be 1000 characters or fewer.

Response `201`: `{ "comment": { ... } }`

Errors: `400` empty or too long, `401` not logged in, `404` post not found.

### DELETE /comments/:id

A comment can be deleted by its author, by the author of the post it belongs to, or by an admin.

Response `204` with no body.

Errors: `401` not logged in, `403` not allowed, `404` comment not found.

## Likes

### POST /posts/:postId/like

Likes a post. Safe to call repeatedly: a user can only like a post once.

Response `200`:
```json
{ "liked": true, "like_count": 4 }
```

Errors: `401` not logged in, `404` post not found.

### DELETE /posts/:postId/like

Removes your like.

Response `200`:
```json
{ "liked": false, "like_count": 3 }
```

## Status Codes

| Code | Meaning                                   |
| ---- | ----------------------------------------- |
| 200  | Success                                   |
| 201  | Created                                   |
| 204  | Success, no content                       |
| 400  | Invalid input                             |
| 401  | Missing or invalid authentication         |
| 403  | Logged in but not allowed                 |
| 404  | Resource not found                        |
| 409  | Conflict (duplicate username or email)    |
| 500  | Server error                              |
