import pool from "../config/db.js";

try {
  await pool.query(`
    DROP TABLE IF EXISTS
      user_badges,
      badges,
      reports,
      notifications,
      poll_votes,
      poll_options,
      polls,
      comments,
      posts,
      favorites,
      group_members,
      fan_groups,
      users,
      roles
    CASCADE
  `);
  console.log("All Fanverse tables dropped. Restart the server or run seed to recreate them.");
} finally {
  await pool.end();
}
