const request = require('supertest');
const { app, resetDb, closeDb, signup, authHeader, createPost } = require('./helpers');

beforeEach(resetDb);
afterAll(closeDb);

describe('creating posts', () => {
  test('requires login', async () => {
    const res = await request(app).post('/api/posts').send({ title: 'Hi', content: 'There' });
    expect(res.status).toBe(401);
  });

  test('a logged-in user can create a post that appears in the list', async () => {
    const { token } = await signup('alice');
    const res = await request(app)
      .post('/api/posts')
      .set(authHeader(token))
      .send({ title: 'My first post', content: 'Hello from Inkwell' });

    expect(res.status).toBe(201);
    expect(res.body.post.slug).toBeDefined();

    const list = await request(app).get('/api/posts');
    expect(list.status).toBe(200);
    expect(list.body.total).toBe(1);
    expect(list.body.posts[0].title).toBe('My first post');
    expect(list.body.posts[0].author).toBe('alice');
  });

  test('rejects a title made only of spaces', async () => {
    const { token } = await signup('alice');
    const res = await request(app)
      .post('/api/posts')
      .set(authHeader(token))
      .send({ title: '   ', content: 'Some content' });

    expect(res.status).toBe(400);
  });

  test('rejects a title longer than 200 characters', async () => {
    const { token } = await signup('alice');
    const res = await request(app)
      .post('/api/posts')
      .set(authHeader(token))
      .send({ title: 'x'.repeat(201), content: 'Some content' });

    expect(res.status).toBe(400);
  });
});

describe('listing and reading posts', () => {
  test('search filters posts by title', async () => {
    const { token } = await signup('alice');
    await createPost(token, { title: 'Learning React' });
    await createPost(token, { title: 'Cooking pasta' });

    const res = await request(app).get('/api/posts?search=react');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(1);
    expect(res.body.posts[0].title).toBe('Learning React');
  });

  test('pagination limits the number of posts returned', async () => {
    const { token } = await signup('alice');
    await createPost(token, { title: 'Post one' });
    await createPost(token, { title: 'Post two' });
    await createPost(token, { title: 'Post three' });

    const res = await request(app).get('/api/posts?limit=2&page=1');
    expect(res.body.posts).toHaveLength(2);
    expect(res.body.total).toBe(3);

    const page2 = await request(app).get('/api/posts?limit=2&page=2');
    expect(page2.body.posts).toHaveLength(1);
  });

  test('a post can be read by its slug', async () => {
    const { token } = await signup('alice');
    const post = await createPost(token, { title: 'Readable post' });

    const res = await request(app).get(`/api/posts/${post.slug}`);
    expect(res.status).toBe(200);
    expect(res.body.post.title).toBe('Readable post');
    expect(res.body.post.liked).toBe(false);
  });

  test('returns 404 for a slug that does not exist', async () => {
    const res = await request(app).get('/api/posts/no-such-post');
    expect(res.status).toBe(404);
  });
});

describe('changing and deleting posts', () => {
  test('only the author can update a post', async () => {
    const alice = await signup('alice');
    const bob = await signup('bob');
    const post = await createPost(alice.token, { title: 'Original title' });

    const byBob = await request(app)
      .put(`/api/posts/${post.id}`)
      .set(authHeader(bob.token))
      .send({ title: 'Hacked' });
    expect(byBob.status).toBe(403);

    const byAlice = await request(app)
      .put(`/api/posts/${post.id}`)
      .set(authHeader(alice.token))
      .send({ title: 'Edited title' });
    expect(byAlice.status).toBe(200);
    expect(byAlice.body.post.title).toBe('Edited title');
    expect(byAlice.body.post.slug).toBe(post.slug);
  });

  test('only the author can delete a post', async () => {
    const alice = await signup('alice');
    const bob = await signup('bob');
    const post = await createPost(alice.token, { title: 'Doomed post' });

    const byBob = await request(app)
      .delete(`/api/posts/${post.id}`)
      .set(authHeader(bob.token));
    expect(byBob.status).toBe(403);

    const byAlice = await request(app)
      .delete(`/api/posts/${post.id}`)
      .set(authHeader(alice.token));
    expect(byAlice.status).toBe(204);

    const after = await request(app).get(`/api/posts/${post.slug}`);
    expect(after.status).toBe(404);
  });

  test('updating a post that does not exist returns 404', async () => {
    const { token } = await signup('alice');
    const res = await request(app)
      .put('/api/posts/99999')
      .set(authHeader(token))
      .send({ title: 'Nothing here' });

    expect(res.status).toBe(404);
  });
});

describe('likes', () => {
  test('liking requires login', async () => {
    const { token } = await signup('alice');
    const post = await createPost(token);

    const res = await request(app).post(`/api/posts/${post.id}/like`);
    expect(res.status).toBe(401);
  });

  test('liking twice counts once, and unliking removes the like', async () => {
    const alice = await signup('alice');
    const bob = await signup('bob');
    const post = await createPost(alice.token);

    const first = await request(app)
      .post(`/api/posts/${post.id}/like`)
      .set(authHeader(bob.token));
    const second = await request(app)
      .post(`/api/posts/${post.id}/like`)
      .set(authHeader(bob.token));
    expect(first.body).toMatchObject({ liked: true, like_count: 1 });
    expect(second.body).toMatchObject({ liked: true, like_count: 1 });

    const asBob = await request(app)
      .get(`/api/posts/${post.slug}`)
      .set(authHeader(bob.token));
    expect(asBob.body.post.liked).toBe(true);

    const removed = await request(app)
      .delete(`/api/posts/${post.id}/like`)
      .set(authHeader(bob.token));
    expect(removed.body).toMatchObject({ liked: false, like_count: 0 });
  });

  test('liking a post that does not exist returns 404', async () => {
    const { token } = await signup('alice');
    const res = await request(app)
      .post('/api/posts/99999/like')
      .set(authHeader(token));

    expect(res.status).toBe(404);
  });
});
