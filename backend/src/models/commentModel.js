import pool from "../config/db.js";

export async function createCommentsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS comments (
      comment_id SERIAL PRIMARY KEY,
      post_id INTEGER NOT NULL REFERENCES posts(post_id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
      comment_text TEXT NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'removed')),
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

export async function getCommentsByPostId(postId) {
  const result = await pool.query(
    `SELECT
      c.*,
      u.username,
      u.full_name,
      u.profile_image
    FROM comments c
    JOIN users u ON u.user_id = c.user_id
    WHERE c.post_id = $1 AND c.status = 'active'
    ORDER BY c.created_at ASC`,
    [postId],
  );
  return result.rows;
}

export async function findCommentById(commentId) {
  const result = await pool.query(
    `SELECT
      c.*,
      p.group_id,
      fg.owner_id AS group_owner_id
    FROM comments c
    JOIN posts p ON p.post_id = c.post_id
    JOIN fan_groups fg ON fg.group_id = p.group_id
    WHERE c.comment_id = $1`,
    [commentId],
  );
  return result.rows[0];
}

export async function createComment({ postId, userId, commentText }) {
  const inserted = await pool.query(
    `INSERT INTO comments (post_id, user_id, comment_text)
     VALUES ($1, $2, $3)
     RETURNING comment_id`,
    [postId, userId, commentText],
  );

  const result = await pool.query(
    `SELECT
      c.*,
      u.username,
      u.full_name,
      u.profile_image
    FROM comments c
    JOIN users u ON u.user_id = c.user_id
    WHERE c.comment_id = $1`,
    [inserted.rows[0].comment_id],
  );
  return result.rows[0];
}

export async function removeComment(commentId) {
  const result = await pool.query(
    `UPDATE comments SET status = 'removed' WHERE comment_id = $1 RETURNING *`,
    [commentId],
  );
  return result.rows[0];
}
