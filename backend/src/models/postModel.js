import pool from "../config/db.js";

export async function createPostsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS posts (
      post_id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
      group_id INTEGER NOT NULL REFERENCES fan_groups(group_id) ON DELETE CASCADE,
      title VARCHAR(200) NOT NULL,
      content TEXT NOT NULL,
      image TEXT DEFAULT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'approved', 'rejected', 'removed')),
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

const POST_BASE_SELECT = `
  SELECT
    p.*,
    u.username AS author_username,
    u.full_name AS author_name,
    u.profile_image AS author_avatar,
    fg.group_name,
    fg.category AS group_category,
    fg.owner_id AS group_owner_id,
    COUNT(DISTINCT c.comment_id) FILTER (WHERE c.status = 'active')::INT AS comment_count
  FROM posts p
  JOIN users u ON u.user_id = p.user_id
  JOIN fan_groups fg ON fg.group_id = p.group_id
  LEFT JOIN comments c ON c.post_id = p.post_id
`;

export async function findPosts({
  groupId,
  status = "approved",
  q,
  feedForUserId = null,
  authorId = null,
  limit = 20,
  offset = 0,
} = {}) {
  const conditions = ["fg.status = 'active'"];
  const params = [];

  if (status && status !== "all") {
    params.push(status);
    conditions.push(`p.status = $${params.length}`);
  }
  if (groupId) {
    params.push(groupId);
    conditions.push(`p.group_id = $${params.length}`);
  }
  if (authorId) {
    params.push(authorId);
    conditions.push(`p.user_id = $${params.length}`);
  }
  if (feedForUserId) {
    params.push(feedForUserId);
    conditions.push(
      `EXISTS (SELECT 1 FROM group_members gm WHERE gm.group_id = p.group_id AND gm.user_id = $${params.length} AND gm.status = 'active')`,
    );
  }
  if (q) {
    params.push(`%${q.trim()}%`);
    conditions.push(
      `(p.title ILIKE $${params.length} OR p.content ILIKE $${params.length} OR fg.group_name ILIKE $${params.length})`,
    );
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  params.push(limit, offset);

  const result = await pool.query(
    `${POST_BASE_SELECT}
     ${whereClause}
     GROUP BY p.post_id, u.username, u.full_name, u.profile_image, fg.group_name, fg.category, fg.owner_id
     ORDER BY p.created_at DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params,
  );
  return result.rows;
}

export async function findPendingPostsForOwner(ownerId, isAdmin = false) {
  const params = [];
  let ownerFilter = "";
  if (!isAdmin) {
    params.push(ownerId);
    ownerFilter = `AND fg.owner_id = $1`;
  }

  const result = await pool.query(
    `${POST_BASE_SELECT}
     WHERE p.status = 'pending' ${ownerFilter}
     GROUP BY p.post_id, u.username, u.full_name, u.profile_image, fg.group_name, fg.category, fg.owner_id
     ORDER BY p.created_at ASC`,
    params,
  );
  return result.rows;
}

export async function findPostById(postId) {
  const result = await pool.query(
    `${POST_BASE_SELECT}
     WHERE p.post_id = $1
     GROUP BY p.post_id, u.username, u.full_name, u.profile_image, fg.group_name, fg.category, fg.owner_id`,
    [postId],
  );
  return result.rows[0];
}

export async function createPost({
  userId,
  groupId,
  title,
  content,
  image = null,
  status = "pending",
}) {
  const result = await pool.query(
    `INSERT INTO posts (user_id, group_id, title, content, image, status)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING post_id`,
    [userId, groupId, title, content, image, status],
  );
  return findPostById(result.rows[0].post_id);
}

export async function updatePost(postId, fields) {
  const allowed = ["title", "content", "image", "status"];
  const sets = [];
  const values = [];

  for (const key of allowed) {
    if (fields[key] !== undefined) {
      values.push(fields[key]);
      sets.push(`${key} = $${values.length}`);
    }
  }

  if (sets.length === 0) {
    return findPostById(postId);
  }

  values.push(postId);
  await pool.query(
    `UPDATE posts SET ${sets.join(", ")} WHERE post_id = $${values.length}`,
    values,
  );
  return findPostById(postId);
}

export async function updatePostStatus(postId, status) {
  await pool.query("UPDATE posts SET status = $1 WHERE post_id = $2", [
    status,
    postId,
  ]);
  return findPostById(postId);
}

export async function deletePost(postId) {
  const result = await pool.query(
    "DELETE FROM posts WHERE post_id = $1 RETURNING *",
    [postId],
  );
  return result.rows[0];
}
