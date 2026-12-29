const request = require('supertest');
const { app, pool, resetDb, closeDb, signup, authHeader, createPost } = require('./helpers');

beforeEach(resetDb);
afterAll(closeDb);

const addComment = async (token, postId, content = 'Nice post!') => {
  const res = await request(app)
    .post(`/api/posts/${postId}/comments`)
    .set(authHeader(token))
    .send({ content });
  return res;
};

describe('adding and listing comments', () => {
  test('requires login to comment', async () => {
    const { token } = await signup('alice');
    const post = await createPost(token);

    const res = await request(app)
      .post(`/api/posts/${post.id}/comments`)
      .send({ content: 'Hello' });
    expect(res.status).toBe(401);
  });

  test('adds a comment and lists it with the author name', async () => {
    const alice = await signup('alice');
    const bob = await signup('bob');
    const post = await createPost(alice.token);

    const created = await addComment(bob.token, post.id, 'Great read');
    expect(created.status).toBe(201);

    const list = await request(app).get(`/api/posts/${post.id}/comments`);
    expect(list.status).toBe(200);
    expect(list.body.comments).toHaveLength(1);
    expect(list.body.comments[0]).toMatchObject({ content: 'Great read', author: 'bob' });
  });

  test('rejects an empty comment', async () => {
    const { token } = await signup('alice');
    const post = await createPost(token);

    const res = await addComment(token, post.id, '   ');
    expect(res.status).toBe(400);
  });

  test('rejects a comment longer than 1000 characters', async () => {
    const { token } = await signup('alice');
    const post = await createPost(token);

    const res = await addComment(token, post.id, 'x'.repeat(1001));
    expect(res.status).toBe(400);
  });

  test('returns 404 when commenting on a post that does not exist', async () => {
    const { token } = await signup('alice');
    const res = await addComment(token, 99999);
    expect(res.status).toBe(404);
  });
});

describe('deleting comments', () => {
  test('the comment author can delete their own comment', async () => {
    const alice = await signup('alice');
    const bob = await signup('bob');
    const post = await createPost(alice.token);
    const comment = (await addComment(bob.token, post.id)).body.comment;

    const res = await request(app)
      .delete(`/api/comments/${comment.id}`)
      .set(authHeader(bob.token));
    expect(res.status).toBe(204);
  });

  test("the post author can delete someone else's comment", async () => {
    const alice = await signup('alice');
    const bob = await signup('bob');
    const post = await createPost(alice.token);
    const comment = (await addComment(bob.token, post.id)).body.comment;

    const res = await request(app)
      .delete(`/api/comments/${comment.id}`)
      .set(authHeader(alice.token));
    expect(res.status).toBe(204);
  });

  test('an unrelated user cannot delete a comment', async () => {
    const alice = await signup('alice');
    const bob = await signup('bob');
    const carol = await signup('carol');
    const post = await createPost(alice.token);
    const comment = (await addComment(bob.token, post.id)).body.comment;

    const res = await request(app)
      .delete(`/api/comments/${comment.id}`)
      .set(authHeader(carol.token));
    expect(res.status).toBe(403);
  });

  test('deleting a post also deletes its comments', async () => {
    const alice = await signup('alice');
    const bob = await signup('bob');
    const post = await createPost(alice.token);
    await addComment(bob.token, post.id);

    await request(app).delete(`/api/posts/${post.id}`).set(authHeader(alice.token));

    const { rows } = await pool.query('SELECT COUNT(*)::int AS count FROM comments');
    expect(rows[0].count).toBe(0);
  });
});
