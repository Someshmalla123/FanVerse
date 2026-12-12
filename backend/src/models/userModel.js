import pool from "../config/db.js";
import { findRoleByName } from "./roleModel.js";

export async function createUsersTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      user_id SERIAL PRIMARY KEY,
      username VARCHAR(50) UNIQUE NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      full_name VARCHAR(100) NOT NULL,
      profile_image TEXT DEFAULT NULL,
      role_id INTEGER NOT NULL REFERENCES roles(role_id),
      status VARCHAR(20) NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'suspended')),
      points INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

const PUBLIC_USER_SELECT = `
  SELECT
    u.user_id AS id,
    u.user_id,
    u.username,
    u.email,
    u.full_name,
    u.profile_image,
    u.role_id,
    r.role_name AS role,
    u.status,
    u.points,
    (FLOOR(u.points / 200.0)::INT + 1) AS level,
    u.created_at
  FROM users u
  JOIN roles r ON r.role_id = u.role_id
`;

export async function findByEmail(email) {
  const result = await pool.query(
    `SELECT
      u.user_id AS id,
      u.user_id,
      u.username,
      u.email,
      u.password_hash,
      u.full_name,
      u.profile_image,
      u.role_id,
      r.role_name AS role,
      u.status,
      u.points,
      (FLOOR(u.points / 200.0)::INT + 1) AS level,
      u.created_at
    FROM users u
    JOIN roles r ON r.role_id = u.role_id
    WHERE LOWER(u.email) = LOWER($1)`,
    [email],
  );
  return result.rows[0];
}

export async function findByUsername(username) {
  const result = await pool.query(
    `${PUBLIC_USER_SELECT} WHERE LOWER(u.username) = LOWER($1)`,
    [username],
  );
  return result.rows[0];
}

export async function findByIdentifier(identifier) {
  const result = await pool.query(
    `SELECT
      u.user_id AS id,
      u.user_id,
      u.username,
      u.email,
      u.password_hash,
      u.full_name,
      u.profile_image,
      u.role_id,
      r.role_name AS role,
      u.status,
      u.points,
      (FLOOR(u.points / 200.0)::INT + 1) AS level,
      u.created_at
    FROM users u
    JOIN roles r ON r.role_id = u.role_id
    WHERE LOWER(u.email) = LOWER($1) OR LOWER(u.username) = LOWER($1)`,
    [identifier],
  );
  return result.rows[0];
}

export async function findById(userId) {
  const result = await pool.query(`${PUBLIC_USER_SELECT} WHERE u.user_id = $1`, [
    userId,
  ]);
  return result.rows[0];
}

export async function createUser({
  username,
  email,
  passwordHash,
  fullName,
  profileImage = null,
  roleName = "user",
}) {
  const role = await findRoleByName(roleName);
  if (!role) {
    throw new Error(`Role '${roleName}' does not exist`);
  }

  const inserted = await pool.query(
    `INSERT INTO users (username, email, password_hash, full_name, profile_image, role_id)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING user_id`,
    [username, email, passwordHash, fullName, profileImage, role.role_id],
  );

  return findById(inserted.rows[0].user_id);
}

export async function updateUserRole(userId, roleName) {
  const role = await findRoleByName(roleName);
  if (!role) {
    throw new Error(`Role '${roleName}' does not exist`);
  }

  await pool.query("UPDATE users SET role_id = $1 WHERE user_id = $2", [
    role.role_id,
    userId,
  ]);
  return findById(userId);
}

export async function updateUserProfile(userId, fields) {
  const allowed = ["full_name", "username", "profile_image", "password_hash"];
  const sets = [];
  const values = [];

  for (const key of allowed) {
    if (fields[key] !== undefined) {
      values.push(fields[key]);
      sets.push(`${key} = $${values.length}`);
    }
  }

  if (sets.length === 0) {
    return findById(userId);
  }

  values.push(userId);
  await pool.query(
    `UPDATE users SET ${sets.join(", ")} WHERE user_id = $${values.length}`,
    values,
  );
  return findById(userId);
}

export async function addPoints(userId, delta) {
  const result = await pool.query(
    `UPDATE users
     SET points = GREATEST(0, points + $1)
     WHERE user_id = $2
     RETURNING user_id, points`,
    [delta, userId],
  );
  return result.rows[0];
}

export async function getAllUsers({ q, role, status, limit = 50, offset = 0 } = {}) {
  const conditions = [];
  const params = [];

  if (q) {
    params.push(`%${q.trim()}%`);
    conditions.push(
      `(u.username ILIKE $${params.length} OR u.full_name ILIKE $${params.length} OR u.email ILIKE $${params.length})`,
    );
  }
  if (role) {
    params.push(role);
    conditions.push(`r.role_name = $${params.length}`);
  }
  if (status) {
    params.push(status);
    conditions.push(`u.status = $${params.length}`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  params.push(limit, offset);

  const result = await pool.query(
    `${PUBLIC_USER_SELECT}
     ${whereClause}
     ORDER BY u.created_at DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params,
  );
  return result.rows;
}

export async function updateUserStatus(userId, status) {
  await pool.query("UPDATE users SET status = $1 WHERE user_id = $2", [
    status,
    userId,
  ]);
  return findById(userId);
}
