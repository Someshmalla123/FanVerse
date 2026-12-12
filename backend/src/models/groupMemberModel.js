import pool from "../config/db.js";

export async function createGroupMembersTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS group_members (
      membership_id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
      group_id INTEGER NOT NULL REFERENCES fan_groups(group_id) ON DELETE CASCADE,
      status VARCHAR(20) NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'pending', 'banned')),
      joined_at TIMESTAMP NOT NULL DEFAULT NOW(),
      UNIQUE (user_id, group_id)
    )
  `);
}

export async function findMembership(userId, groupId) {
  const result = await pool.query(
    "SELECT * FROM group_members WHERE user_id = $1 AND group_id = $2",
    [userId, groupId],
  );
  return result.rows[0];
}

export async function joinGroup(userId, groupId) {
  const result = await pool.query(
    `INSERT INTO group_members (user_id, group_id, status)
     VALUES ($1, $2, 'active')
     ON CONFLICT (user_id, group_id) DO NOTHING
     RETURNING *`,
    [userId, groupId],
  );
  return { membership: result.rows[0], created: result.rowCount > 0 };
}

export async function leaveGroup(userId, groupId) {
  const result = await pool.query(
    "DELETE FROM group_members WHERE user_id = $1 AND group_id = $2 RETURNING *",
    [userId, groupId],
  );
  return result.rows[0];
}

export async function getGroupMembers(groupId) {
  const result = await pool.query(
    `SELECT
      gm.membership_id,
      gm.status,
      gm.joined_at,
      u.user_id,
      u.username,
      u.full_name,
      u.profile_image,
      u.points,
      r.role_name AS role
    FROM group_members gm
    JOIN users u ON u.user_id = gm.user_id
    JOIN roles r ON r.role_id = u.role_id
    WHERE gm.group_id = $1
    ORDER BY gm.joined_at ASC`,
    [groupId],
  );
  return result.rows;
}

export async function updateMembershipStatus(userId, groupId, status) {
  const result = await pool.query(
    `UPDATE group_members
     SET status = $1
     WHERE user_id = $2 AND group_id = $3
     RETURNING *`,
    [status, userId, groupId],
  );
  return result.rows[0];
}
