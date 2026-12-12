import bcrypt from "bcryptjs";
import { AppError } from "../utils/AppError.js";
import { validateRegister, validateLogin } from "../utils/validator.js";
import {
  signToken,
  COOKIE_NAME,
  cookieOptions,
  clearCookieOptions,
} from "../utils/token.js";
import {
  createUser,
  findByEmail,
  findByUsername,
  findByIdentifier,
  findById,
  updateUserProfile,
} from "../models/userModel.js";
import { getUserBadges } from "../models/badgeModel.js";
import { countUnreadNotifications } from "../models/notificationModel.js";
import pool from "../config/db.js";

function sanitizeUsernameFromEmail(email) {
  const base = email
    .split("@")[0]
    .replace(/[^a-zA-Z0-9_]/g, "_")
    .slice(0, 20);
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `${base || "fan"}_${suffix}`;
}

export async function register(req, res) {
  const error = validateRegister(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const fullName = (req.body.full_name ?? req.body.name).trim();
  const email = req.body.email.trim().toLowerCase();
  const profileImage = req.body.profile_image ?? null;

  const existingEmail = await findByEmail(email);
  if (existingEmail) {
    throw new AppError("Email already registered", 409);
  }

  let username = req.body.username?.trim();
  if (username) {
    const existingUsername = await findByUsername(username);
    if (existingUsername) {
      throw new AppError("Username is already taken", 409);
    }
  } else {
    username = sanitizeUsernameFromEmail(email);
  }

  const passwordHash = await bcrypt.hash(req.body.password, 10);
  const user = await createUser({
    username,
    email,
    passwordHash,
    fullName,
    profileImage,
  });

  res.status(201).json({ message: "Registered successfully", user });
}

export async function login(req, res) {
  const error = validateLogin(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const identifier = (
    req.body.identifier ??
    req.body.email ??
    req.body.username
  ).trim();
  const user = await findByIdentifier(identifier);

  const passwordMatches = user
    ? await bcrypt.compare(req.body.password, user.password_hash)
    : false;

  if (!user || !passwordMatches) {
    throw new AppError("Invalid email or password", 401);
  }

  if (user.status === "suspended") {
    throw new AppError("Your account has been suspended", 403);
  }

  const token = signToken({ id: user.user_id, role: user.role });
  res.cookie(COOKIE_NAME, token, cookieOptions);

  const { password_hash: _, ...safeUser } = user;
  res.json({
    message: "Logged in successfully",
    token,
    user: safeUser,
  });
}

export async function me(req, res) {
  const user = await findById(req.userId);
  if (!user) {
    throw new AppError("User no longer exists", 401);
  }

  const [badges, unreadNotifications, countsRes] = await Promise.all([
    getUserBadges(req.userId),
    countUnreadNotifications(req.userId),
    pool.query(
      `SELECT
        (SELECT COUNT(*)::INT FROM group_members WHERE user_id = $1 AND status = 'active') AS joined_groups_count,
        (SELECT COUNT(*)::INT FROM favorites WHERE user_id = $1) AS favorites_count,
        (SELECT COUNT(*)::INT FROM fan_groups WHERE owner_id = $1 AND status != 'archived') AS owned_groups_count`,
      [req.userId],
    ),
  ]);

  res.json({
    user,
    badges,
    unread_notifications: unreadNotifications,
    stats: countsRes.rows[0],
  });
}

export async function updateMe(req, res) {
  const { full_name, username, profile_image } = req.body ?? {};
  const updates = {};

  if (full_name !== undefined) {
    if (typeof full_name !== "string" || full_name.trim().length < 2) {
      throw new AppError("Full name must be at least 2 characters", 400);
    }
    updates.full_name = full_name.trim();
  }

  if (username !== undefined) {
    if (typeof username !== "string" || !/^[a-zA-Z0-9_]{3,30}$/.test(username.trim())) {
      throw new AppError(
        "Username must be 3-30 characters and contain only letters, numbers, and underscores",
        400,
      );
    }
    const existing = await findByUsername(username.trim());
    if (existing && existing.user_id !== req.userId) {
      throw new AppError("Username is already taken", 409);
    }
    updates.username = username.trim();
  }

  if (profile_image !== undefined) {
    updates.profile_image = profile_image;
  }

  const user = await updateUserProfile(req.userId, updates);
  res.json({ message: "Profile updated", user });
}

export function logout(req, res) {
  res.clearCookie(COOKIE_NAME, clearCookieOptions);
  res.json({ message: "Logged out successfully" });
}
