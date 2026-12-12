import pool from "../config/db.js";

export async function createNotificationsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS notifications (
      notification_id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
      message TEXT NOT NULL,
      type VARCHAR(50) NOT NULL DEFAULT 'info',
      is_read BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

export async function createNotification({ userId, message, type = "info" }) {
  const result = await pool.query(
    `INSERT INTO notifications (user_id, message, type)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [userId, message, type],
  );
  return result.rows[0];
}

export async function getUserNotifications(userId, { unreadOnly = false, limit = 30 } = {}) {
  const unreadFilter = unreadOnly ? "AND is_read = FALSE" : "";
  const result = await pool.query(
    `SELECT * FROM notifications
     WHERE user_id = $1 ${unreadFilter}
     ORDER BY created_at DESC
     LIMIT $2`,
    [userId, limit],
  );
  return result.rows;
}

export async function countUnreadNotifications(userId) {
  const result = await pool.query(
    "SELECT COUNT(*)::INT AS count FROM notifications WHERE user_id = $1 AND is_read = FALSE",
    [userId],
  );
  return result.rows[0].count;
}

export async function markNotificationRead(notificationId, userId) {
  const result = await pool.query(
    `UPDATE notifications
     SET is_read = TRUE
     WHERE notification_id = $1 AND user_id = $2
     RETURNING *`,
    [notificationId, userId],
  );
  return result.rows[0];
}

export async function markAllNotificationsRead(userId) {
  await pool.query(
    "UPDATE notifications SET is_read = TRUE WHERE user_id = $1 AND is_read = FALSE",
    [userId],
  );
}
