import pool from "../config/db.js";

export async function createReportsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS reports (
      report_id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
      post_id INTEGER DEFAULT NULL REFERENCES posts(post_id) ON DELETE CASCADE,
      comment_id INTEGER DEFAULT NULL REFERENCES comments(comment_id) ON DELETE CASCADE,
      reason VARCHAR(300) NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'open'
        CHECK (status IN ('open', 'resolved', 'dismissed')),
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      CHECK (post_id IS NOT NULL OR comment_id IS NOT NULL)
    )
  `);
}

export async function createReport({ userId, postId = null, commentId = null, reason }) {
  const result = await pool.query(
    `INSERT INTO reports (user_id, post_id, comment_id, reason)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [userId, postId, commentId, reason],
  );
  return result.rows[0];
}

export async function getAllReports({ status } = {}) {
  const params = [];
  let whereClause = "";
  if (status && status !== "all") {
    params.push(status);
    whereClause = "WHERE r.status = $1";
  }

  const result = await pool.query(
    `SELECT
      r.*,
      u.username AS reporter_username,
      p.title AS post_title,
      p.status AS post_status,
      c.comment_text
    FROM reports r
    JOIN users u ON u.user_id = r.user_id
    LEFT JOIN posts p ON p.post_id = r.post_id
    LEFT JOIN comments c ON c.comment_id = r.comment_id
    ${whereClause}
    ORDER BY r.created_at DESC`,
    params,
  );
  return result.rows;
}

export async function findReportById(reportId) {
  const result = await pool.query("SELECT * FROM reports WHERE report_id = $1", [
    reportId,
  ]);
  return result.rows[0];
}

export async function updateReportStatus(reportId, status) {
  const result = await pool.query(
    "UPDATE reports SET status = $1 WHERE report_id = $2 RETURNING *",
    [status, reportId],
  );
  return result.rows[0];
}
