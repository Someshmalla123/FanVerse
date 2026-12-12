import pool from "../config/db.js";

export async function createFanGroupsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS fan_groups (
      group_id SERIAL PRIMARY KEY,
      group_name VARCHAR(120) UNIQUE NOT NULL,
      description TEXT NOT NULL,
      category VARCHAR(50) NOT NULL
        CHECK (category IN ('Anime', 'Music', 'Gaming', 'Film', 'Sports', 'Books', 'Other')),
      cover_image TEXT DEFAULT NULL,
      owner_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
      status VARCHAR(20) NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'pending', 'archived')),
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

export async function findAllGroups({
  q,
  category,
  status = "active",
  sort = "trending",
  viewerId = null,
  ownerId = null,
  limit = 20,
  offset = 0,
} = {}) {
  const conditions = [];
  const params = [viewerId];

  if (status && status !== "all") {
    params.push(status);
    conditions.push(`fg.status = $${params.length}`);
  }
  if (category && category !== "All") {
    params.push(category);
    conditions.push(`fg.category = $${params.length}`);
  }
  if (ownerId) {
    params.push(ownerId);
    conditions.push(`fg.owner_id = $${params.length}`);
  }
  if (q) {
    params.push(`%${q.trim()}%`);
    conditions.push(
      `(fg.group_name ILIKE $${params.length} OR fg.description ILIKE $${params.length} OR fg.category ILIKE $${params.length})`,
    );
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const orderBy =
    sort === "newest"
      ? "fg.created_at DESC"
      : "member_count DESC, post_count DESC, fg.created_at DESC";

  params.push(limit, offset);

  const result = await pool.query(
    `SELECT
      fg.*,
      u.username AS owner_username,
      u.full_name AS owner_name,
      COUNT(DISTINCT gm.membership_id) FILTER (WHERE gm.status = 'active')::INT AS member_count,
      COUNT(DISTINCT p.post_id) FILTER (WHERE p.status = 'approved')::INT AS post_count,
      BOOL_OR(gm.user_id = $1 AND gm.status = 'active') AS is_member,
      EXISTS(
        SELECT 1 FROM favorites f
        WHERE f.group_id = fg.group_id AND f.user_id = $1
      ) AS is_favorite
    FROM fan_groups fg
    JOIN users u ON u.user_id = fg.owner_id
    LEFT JOIN group_members gm ON gm.group_id = fg.group_id
    LEFT JOIN posts p ON p.group_id = fg.group_id
    ${whereClause}
    GROUP BY fg.group_id, u.username, u.full_name
    ORDER BY ${orderBy}
    LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params,
  );
  return result.rows;
}

export async function findGroupById(groupId, viewerId = null) {
  const result = await pool.query(
    `SELECT
      fg.*,
      u.username AS owner_username,
      u.full_name AS owner_name,
      COUNT(DISTINCT gm.membership_id) FILTER (WHERE gm.status = 'active')::INT AS member_count,
      COUNT(DISTINCT p.post_id) FILTER (WHERE p.status = 'approved')::INT AS post_count,
      BOOL_OR(gm.user_id = $2 AND gm.status = 'active') AS is_member,
      EXISTS(
        SELECT 1 FROM favorites f
        WHERE f.group_id = fg.group_id AND f.user_id = $2
      ) AS is_favorite
    FROM fan_groups fg
    JOIN users u ON u.user_id = fg.owner_id
    LEFT JOIN group_members gm ON gm.group_id = fg.group_id
    LEFT JOIN posts p ON p.group_id = fg.group_id
    WHERE fg.group_id = $1
    GROUP BY fg.group_id, u.username, u.full_name`,
    [groupId, viewerId],
  );
  return result.rows[0];
}

export async function findGroupByName(groupName) {
  const result = await pool.query(
    "SELECT * FROM fan_groups WHERE LOWER(group_name) = LOWER($1)",
    [groupName],
  );
  return result.rows[0];
}

export async function createGroup({
  groupName,
  description,
  category,
  coverImage = null,
  ownerId,
  status = "active",
}) {
  const result = await pool.query(
    `INSERT INTO fan_groups (group_name, description, category, cover_image, owner_id, status)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [groupName, description, category, coverImage, ownerId, status],
  );
  return result.rows[0];
}

export async function updateGroup(groupId, fields) {
  const allowed = ["group_name", "description", "category", "cover_image", "status"];
  const sets = [];
  const values = [];

  for (const key of allowed) {
    if (fields[key] !== undefined) {
      values.push(fields[key]);
      sets.push(`${key} = $${values.length}`);
    }
  }

  if (sets.length === 0) {
    return findGroupById(groupId);
  }

  values.push(groupId);
  await pool.query(
    `UPDATE fan_groups SET ${sets.join(", ")} WHERE group_id = $${values.length}`,
    values,
  );
  return findGroupById(groupId);
}

export async function deleteGroup(groupId) {
  const result = await pool.query(
    "DELETE FROM fan_groups WHERE group_id = $1 RETURNING *",
    [groupId],
  );
  return result.rows[0];
}

export async function countActiveOwnedGroups(ownerId) {
  const result = await pool.query(
    "SELECT COUNT(*)::INT AS count FROM fan_groups WHERE owner_id = $1 AND status != 'archived'",
    [ownerId],
  );
  return result.rows[0].count;
}
