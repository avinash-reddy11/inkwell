const request = require('supertest');
const app = require('../src/app');
const pool = require('../src/config/db');

// Empty every table and restart the id counters, so each test starts clean.
const resetDb = () =>
  pool.query('TRUNCATE users, posts, comments, likes, tags, post_tags RESTART IDENTITY CASCADE');

const closeDb = () => pool.end();

// Creates a user through the real API and returns their token.
const signup = async (username) => {
  const res = await request(app)
    .post('/api/auth/signup')
    .send({ username, email: `${username}@test.com`, password: 'password123' });
  return { token: res.body.token, user: res.body.user };
};

const authHeader = (token) => ({ Authorization: `Bearer ${token}` });

// Creates a post through the real API and returns it.
const createPost = async (token, overrides = {}) => {
  const res = await request(app)
    .post('/api/posts')
    .set(authHeader(token))
    .send({ title: 'Test post', content: 'Some content', ...overrides });
  return res.body.post;
};

module.exports = { app, pool, resetDb, closeDb, signup, authHeader, createPost };
