const pool = require('../config/db');
const { publishedPostExists } = require('../models/postModel');

exports.getComments = async (req, res) => {
  const postId = parseInt(req.params.postId, 10);
  if (!Number.isInteger(postId)) return res.status(400).json({ error: 'Invalid post id' });
  try {
    const { rows } = await pool.query(
      `SELECT c.id, c.content, c.created_at, c.user_id, u.username AS author
       FROM comments c
       JOIN users u ON u.id = c.user_id
       JOIN posts p ON p.id = c.post_id
       WHERE c.post_id = $1 AND p.status = 'published'
       ORDER BY c.created_at ASC`,
      [postId]
    );
    res.json({ comments: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.addComment = async (req, res) => {
  const postId = parseInt(req.params.postId, 10);
  if (!Number.isInteger(postId)) return res.status(400).json({ error: 'Invalid post id' });

  const content = (req.body.content || '').trim();
  if (!content) return res.status(400).json({ error: 'Comment cannot be empty' });
  if (content.length > 1000) {
    return res.status(400).json({ error: 'Comment must be 1000 characters or fewer' });
  }

  try {
    if (!(await publishedPostExists(postId))) {
      return res.status(404).json({ error: 'Post not found' });
    }
    const { rows } = await pool.query(
      'INSERT INTO comments (post_id, user_id, content) VALUES ($1, $2, $3) RETURNING *',
      [postId, req.user.id, content]
    );
    res.status(201).json({ comment: rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.deleteComment = async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid comment id' });
  try {
    const { rows } = await pool.query(
      `SELECT c.*, p.author_id AS post_author_id
       FROM comments c
       JOIN posts p ON p.id = c.post_id
       WHERE c.id = $1`,
      [id]
    );
    const comment = rows[0];
    if (!comment) return res.status(404).json({ error: 'Comment not found' });

    const isCommentAuthor = comment.user_id === req.user.id;
    const isPostAuthor = comment.post_author_id === req.user.id;
    const isAdmin = req.user.role === 'admin';
    if (!isCommentAuthor && !isPostAuthor && !isAdmin) {
      return res.status(403).json({
        error: 'Only the comment author, the post author, or an admin can delete this comment',
      });
    }

    await pool.query('DELETE FROM comments WHERE id = $1', [id]);
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};