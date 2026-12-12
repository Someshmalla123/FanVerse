import pool from "../config/db.js";
import { addPoints } from "./userModel.js";
import { createNotification } from "./notificationModel.js";

export async function createBadgesTables() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS badges (
      badge_id SERIAL PRIMARY KEY,
      name VARCHAR(80) UNIQUE NOT NULL,
      description VARCHAR(255) NOT NULL,
      icon VARCHAR(50) DEFAULT 'award',
      points_required INTEGER NOT NULL DEFAULT 0,
      criteria_type VARCHAR(50) NOT NULL,
      criteria_count INTEGER NOT NULL DEFAULT 1
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS user_badges (
      user_badge_id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
      badge_id INTEGER NOT NULL REFERENCES badges(badge_id) ON DELETE CASCADE,
      earned_at TIMESTAMP NOT NULL DEFAULT NOW(),
      UNIQUE (user_id, badge_id)
    )
  `);
}

export async function seedBadges() {
  const defaultBadges = [
    ["First Fandom", "Joined your first fan group", "sparkles", 10, "follow_count", 1],
    ["Fandom Explorer", "Joined 3 or more fan groups", "compass", 30, "follow_count", 3],
    ["Voice of the Fans", "Posted your first comment", "message-circle", 5, "comment_count", 1],
    ["Gold Voter", "Voted in a community poll", "check-circle", 10, "vote_count", 1],
    ["Community Creator", "Created a fan page on Fanverse", "crown", 25, "owned_group_count", 1],
    ["Rising Star", "Earned 100 fan points", "star", 100, "points", 100],
  ];

  for (const [name, description, icon, pointsRequired, criteriaType, criteriaCount] of defaultBadges) {
    await pool.query(
      `INSERT INTO badges (name, description, icon, points_required, criteria_type, criteria_count)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (name) DO NOTHING`,
      [name, description, icon, pointsRequired, criteriaType, criteriaCount],
    );
  }
}

export async function getAllBadges() {
  const result = await pool.query("SELECT * FROM badges ORDER BY badge_id ASC");
  return result.rows;
}

export async function getUserBadges(userId) {
  const result = await pool.query(
    `SELECT b.*, ub.earned_at
     FROM user_badges ub
     JOIN badges b ON b.badge_id = ub.badge_id
     WHERE ub.user_id = $1
     ORDER BY ub.earned_at DESC`,
    [userId],
  );
  return result.rows;
}

export async function getLeaderboard(limit = 10) {
  const result = await pool.query(
    `SELECT
      u.user_id,
      u.username,
      u.full_name,
      u.profile_image,
      u.points,
      (FLOOR(u.points / 200.0)::INT + 1) AS level,
      COUNT(ub.user_badge_id)::INT AS badge_count
    FROM users u
    LEFT JOIN user_badges ub ON ub.user_id = u.user_id
    WHERE u.status = 'active'
    GROUP BY u.user_id
    ORDER BY u.points DESC, u.created_at ASC
    LIMIT $1`,
    [limit],
  );
  return result.rows;
}

export async function awardPointsAndCheckBadges(userId, pointsDelta = 0) {
  if (pointsDelta !== 0) {
    await addPoints(userId, pointsDelta);
  }

  const statsRes = await pool.query(
    `SELECT
      u.points,
      (SELECT COUNT(*)::INT FROM group_members WHERE user_id = $1 AND status = 'active') AS follow_count,
      (SELECT COUNT(*)::INT FROM comments WHERE user_id = $1 AND status = 'active') AS comment_count,
      (SELECT COUNT(*)::INT FROM poll_votes WHERE user_id = $1) AS vote_count,
      (SELECT COUNT(*)::INT FROM fan_groups WHERE owner_id = $1 AND status != 'archived') AS owned_group_count
    FROM users u
    WHERE u.user_id = $1`,
    [userId],
  );

  if (statsRes.rowCount === 0) return [];
  const stats = statsRes.rows[0];

  const eligibleRes = await pool.query(
    `SELECT b.*
     FROM badges b
     WHERE NOT EXISTS (
       SELECT 1 FROM user_badges ub WHERE ub.user_id = $1 AND ub.badge_id = b.badge_id
     )`,
    [userId],
  );

  const newlyEarned = [];
  for (const badge of eligibleRes.rows) {
    const metricValue = stats[badge.criteria_type] ?? 0;
    if (metricValue >= badge.criteria_count) {
      const inserted = await pool.query(
        `INSERT INTO user_badges (user_id, badge_id)
         VALUES ($1, $2)
         ON CONFLICT (user_id, badge_id) DO NOTHING
         RETURNING *`,
        [userId, badge.badge_id],
      );
      if (inserted.rowCount > 0) {
        newlyEarned.push(badge);
        await createNotification({
          userId,
          message: `You earned the ${badge.name} badge!`,
          type: "badge",
        });
      }
    }
  }

  return newlyEarned;
}
