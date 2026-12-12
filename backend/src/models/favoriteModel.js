import pool from "../config/db.js";

export async function createFavoritesTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS favorites (
      favorite_id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
      group_id INTEGER NOT NULL REFERENCES fan_groups(group_id) ON DELETE CASCADE,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      UNIQUE (user_id, group_id)
    )
  `);
}

export async function getUserFavorites(userId) {
  const result = await pool.query(
    `SELECT
      f.favorite_id,
      f.created_at AS favorited_at,
      fg.*,
      u.username AS owner_username,
      COUNT(DISTINCT gm.membership_id) FILTER (WHERE gm.status = 'active')::INT AS member_count
    FROM favorites f
    JOIN fan_groups fg ON fg.group_id = f.group_id
    JOIN users u ON u.user_id = fg.owner_id
    LEFT JOIN group_members gm ON gm.group_id = fg.group_id
    WHERE f.user_id = $1 AND fg.status = 'active'
    GROUP BY f.favorite_id, fg.group_id, u.username
    ORDER BY f.created_at DESC`,
    [userId],
  );
  return result.rows;
}

export async function addFavorite(userId, groupId) {
  const result = await pool.query(
    `INSERT INTO favorites (user_id, group_id)
     VALUES ($1, $2)
     ON CONFLICT (user_id, group_id) DO NOTHING
     RETURNING *`,
    [userId, groupId],
  );
  return { favorite: result.rows[0], created: result.rowCount > 0 };
}

export async function removeFavorite(userId, groupId) {
  const result = await pool.query(
    "DELETE FROM favorites WHERE user_id = $1 AND group_id = $2 RETURNING *",
    [userId, groupId],
  );
  return result.rows[0];
}
