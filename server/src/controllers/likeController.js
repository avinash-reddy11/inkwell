const pool = require('../config/db');
const { publishedPostExists } = require('../models/postModel');

const countLikes = async (postId) => {
  const { rows } = await pool.query(
    'SELECT COUNT(*)::int AS like_count FROM likes WHERE post_id = $1',
    [postId]
  );
  return rows[0].like_count;
};

exports.likePost = async (req, res) => {
  const postId = parseInt(req.params.postId, 10);
  if (!Number.isInteger(postId)) return res.status(400).json({ error: 'Invalid post id' });
  try {
    if (!(await publishedPostExists(postId))) {
      return res.status(404).json({ error: 'Post not found' });
    }
    await pool.query(
      'INSERT INTO likes (user_id, post_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [req.user.id, postId]
    );
    res.json({ liked: true, like_count: await countLikes(postId) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.unlikePost = async (req, res) => {
  const postId = parseInt(req.params.postId, 10);
  if (!Number.isInteger(postId)) return res.status(400).json({ error: 'Invalid post id' });
  try {
    await pool.query('DELETE FROM likes WHERE user_id = $1 AND post_id = $2', [req.user.id, postId]);
    res.json({ liked: false, like_count: await countLikes(postId) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};