const request = require('supertest');
const { app, resetDb, closeDb, signup, authHeader } = require('./helpers');

beforeEach(resetDb);
afterAll(closeDb);

describe('POST /api/auth/signup', () => {
  test('creates a user and returns a token', async () => {
    const res = await request(app)
      .post('/api/auth/signup')
      .send({ username: 'alice', email: 'alice@test.com', password: 'password123' });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user).toMatchObject({ username: 'alice', email: 'alice@test.com', role: 'user' });
    expect(res.body.user.password_hash).toBeUndefined();
  });

  test('rejects a duplicate email', async () => {
    await signup('alice');
    const res = await request(app)
      .post('/api/auth/signup')
      .send({ username: 'alice2', email: 'alice@test.com', password: 'password123' });

    expect(res.status).toBe(409);
  });

  test('rejects a password shorter than 8 characters', async () => {
    const res = await request(app)
      .post('/api/auth/signup')
      .send({ username: 'alice', email: 'alice@test.com', password: 'short' });

    expect(res.status).toBe(400);
  });

  test('rejects a username longer than 30 characters', async () => {
    const res = await request(app)
      .post('/api/auth/signup')
      .send({ username: 'a'.repeat(31), email: 'long@test.com', password: 'password123' });

    expect(res.status).toBe(400);
  });
});

describe('POST /api/auth/login', () => {
  test('returns a token for correct credentials', async () => {
    await signup('alice');
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'alice@test.com', password: 'password123' });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  test('returns 401 for a wrong password', async () => {
    await signup('alice');
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'alice@test.com', password: 'wrongpassword' });

    expect(res.status).toBe(401);
  });

  test('gives the same error for an unknown email as for a wrong password', async () => {
    await signup('alice');
    const wrongPassword = await request(app)
      .post('/api/auth/login')
      .send({ email: 'alice@test.com', password: 'wrongpassword' });
    const unknownEmail = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@test.com', password: 'password123' });

    expect(unknownEmail.status).toBe(401);
    expect(unknownEmail.body.error).toBe(wrongPassword.body.error);
  });
});

describe('GET /api/auth/me', () => {
  test('requires a token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  test('rejects an invalid token', async () => {
    const res = await request(app).get('/api/auth/me').set(authHeader('not-a-real-token'));
    expect(res.status).toBe(401);
  });

  test('returns the current user for a valid token', async () => {
    const { token } = await signup('alice');
    const res = await request(app).get('/api/auth/me').set(authHeader(token));

    expect(res.status).toBe(200);
    expect(res.body.user.username).toBe('alice');
  });
});
