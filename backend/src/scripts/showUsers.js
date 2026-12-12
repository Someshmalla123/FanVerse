import pool from "../config/db.js";

try {
  const result = await pool.query(`
    SELECT
      u.user_id,
      u.username,
      u.email,
      u.full_name,
      r.role_name AS role,
      u.status,
      u.points,
      u.created_at
    FROM users u
    JOIN roles r ON r.role_id = u.role_id
    ORDER BY u.user_id
  `);
  console.table(result.rows);
} finally {
  await pool.end();
}
