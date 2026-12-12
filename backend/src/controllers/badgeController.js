import {
  getAllBadges,
  getUserBadges,
  getLeaderboard,
} from "../models/badgeModel.js";
import { findById } from "../models/userModel.js";

export async function listBadges(req, res) {
  const badges = await getAllBadges();
  res.json({ badges });
}

export async function myBadges(req, res) {
  const [user, earnedBadges, allBadges] = await Promise.all([
    findById(req.userId),
    getUserBadges(req.userId),
    getAllBadges(),
  ]);

  const earnedIds = new Set(earnedBadges.map((b) => b.badge_id));
  const nextLevelPoints = user.level * 200;

  res.json({
    points: user.points,
    level: user.level,
    points_to_next_level: Math.max(0, nextLevelPoints - user.points),
    earned_badges: earnedBadges,
    locked_badges: allBadges.filter((b) => !earnedIds.has(b.badge_id)),
  });
}

export async function leaderboard(req, res) {
  const limit = req.query.limit ? Math.min(Number(req.query.limit), 50) : 10;
  const leaders = await getLeaderboard(limit);
  res.json({ leaderboard: leaders });
}
