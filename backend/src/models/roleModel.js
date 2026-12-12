import pool from "../config/db.js";

export async function createRolesTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS roles (
      role_id SERIAL PRIMARY KEY,
      role_name VARCHAR(30) UNIQUE NOT NULL
        CHECK (role_name IN ('admin', 'group_owner', 'user'))
    )
  `);
}

export async function seedRoles() {
  await pool.query(`
    INSERT INTO roles (role_name)
    VALUES ('admin'), ('group_owner'), ('user')
    ON CONFLICT (role_name) DO NOTHING
  `);
}

export async function findRoleByName(roleName) {
  const result = await pool.query(
    "SELECT role_id, role_name FROM roles WHERE role_name = $1",
    [roleName],
  );
  return result.rows[0];
}
