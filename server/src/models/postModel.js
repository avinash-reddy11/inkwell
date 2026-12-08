const pool = require('../config/db');

exports.publishedPostExists = async (postId) => {
  const { rowCount } = await pool.query(
    "SELECT 1 FROM posts WHERE id = $1 AND status = 'published'",
    [postId]
  );
  return rowCount > 0;
};