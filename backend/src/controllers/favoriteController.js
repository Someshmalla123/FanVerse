import { AppError } from "../utils/AppError.js";
import { findGroupById } from "../models/fanGroupModel.js";
import {
  getUserFavorites,
  addFavorite,
  removeFavorite,
} from "../models/favoriteModel.js";
import { awardPointsAndCheckBadges } from "../models/badgeModel.js";

function parseGroupId(raw) {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("Invalid group ID", 400);
  }
  return id;
}

export async function listFavorites(req, res) {
  const favorites = await getUserFavorites(req.userId);
  res.json({ favorites });
}

export async function saveFavorite(req, res) {
  const groupId = parseGroupId(req.params.groupId);
  const group = await findGroupById(groupId);
  if (!group || group.status !== "active") {
    throw new AppError("Fan group not found", 404);
  }

  const { favorite, created } = await addFavorite(req.userId, groupId);
  const earnedBadges = created
    ? await awardPointsAndCheckBadges(req.userId, 5)
    : [];

  res.status(created ? 201 : 200).json({
    message: created ? "Added to favorites" : "Already in favorites",
    favorite,
    earned_badges: earnedBadges,
  });
}

export async function deleteFavorite(req, res) {
  const groupId = parseGroupId(req.params.groupId);
  const removed = await removeFavorite(req.userId, groupId);
  if (!removed) {
    throw new AppError("Favorite not found", 404);
  }
  res.json({ message: "Removed from favorites" });
}
