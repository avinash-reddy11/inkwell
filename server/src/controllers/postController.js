const pool = require('../config/db');

const makeSlug = (title) =>
  title.toLowerCase().trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 60) + '-' + Date.now().toString(36);

const VALID_STATUS = ['draft', 'published'];

// Loads a post and checks the logged-in user may change it.
// Sends the error response itself and returns null if not allowed.
const getOwnedPost = async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) {
    res.status(400).json({ error: 'Invalid post id' });
    return null;
  }
  const { rows } = await pool.query('SELECT * FROM posts WHERE id = $1', [id]);
  const post = rows[0];
  if (!post) {
    res.status(404).json({ error: 'Post not found' });
    return null;
  }
  if (post.author_id !== req.user.id && req.user.role !== 'admin') {
    res.status(403).json({ error: 'You can only change your own posts' });
    return null;
  }
  return post;
};

exports.createPost = async (req, res) => {
  const title = (req.body.title || '').trim();
  const content = (req.body.content || '').trim();
  const { status } = req.body;

  if (!title || !content) {
    return res.status(400).json({ error: 'Title and content are required' });
  }
  if (title.length > 200) {
    return res.status(400).json({ error: 'Title must be 200 characters or fewer' });
  }
  try {
    const { rows } = await pool.query(
      `INSERT INTO posts (author_id, title, slug, content, status)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [req.user.id, title, makeSlug(title), content, VALID_STATUS.includes(status) ? status : 'published']
    );
    res.status(201).json({ post: rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getPosts = async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);
  const offset = (page - 1) * limit;
  const search = req.query.search ? `%${req.query.search}%` : '%';
  try {
    const { rows } = await pool.query(
      `SELECT p.id, p.title, p.slug, LEFT(p.content, 200) AS excerpt, p.created_at,
              u.username AS author,
              (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id)::int AS like_count,
              (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id)::int AS comment_count
       FROM posts p JOIN users u ON u.id = p.author_id
       WHERE p.status = 'published' AND (p.title ILIKE $1 OR p.content ILIKE $1)
       ORDER BY p.created_at DESC
       LIMIT $2 OFFSET $3`,
      [search, limit, offset]
    );
    const count = await pool.query(
      `SELECT COUNT(*)::int AS total FROM posts
       WHERE status = 'published' AND (title ILIKE $1 OR content ILIKE $1)`,
      [search]
    );
    res.json({ posts: rows, page, limit, total: count.rows[0].total });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getPostBySlug = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT p.id, p.author_id, p.title, p.slug, p.content, p.created_at, p.updated_at,
              u.username AS author,
              (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id)::int AS like_count,
              EXISTS (SELECT 1 FROM likes l WHERE l.post_id = p.id AND l.user_id = $2) AS liked
      FROM posts p JOIN users u ON u.id = p.author_id
      WHERE p.slug = $1 AND p.status = 'published'`,
      [req.params.slug, req.user ? req.user.id : null]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Post not found' });
    res.json({ post: rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.updatePost = async (req, res) => {
  try {
    const post = await getOwnedPost(req, res);
    if (!post) return;
    const { title, content, status } = req.body;
    if (title !== undefined && (!title.trim() || title.trim().length > 200)) {
      return res.status(400).json({ error: 'Title must be 1 to 200 characters' });
    }
    if (content !== undefined && !content.trim()) {
      return res.status(400).json({ error: 'Content cannot be empty' });
    }
    const { rows } = await pool.query(
      `UPDATE posts
       SET title = COALESCE($1, title),
           content = COALESCE($2, content),
           status = COALESCE($3, status),
           updated_at = NOW()
       WHERE id = $4 RETURNING *`,
            [title ? title.trim() : null, content ? content.trim() : null, VALID_STATUS.includes(status) ? status : null, post.id]
    );
    res.json({ post: rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.deletePost = async (req, res) => {
  try {
    const post = await getOwnedPost(req, res);
    if (!post) return;
    await pool.query('DELETE FROM posts WHERE id = $1', [post.id]);
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};