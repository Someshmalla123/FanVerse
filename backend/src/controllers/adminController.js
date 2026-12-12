import pool from "../config/db.js";
import { AppError } from "../utils/AppError.js";
import {
  getAllUsers,
  findById,
  updateUserRole,
  updateUserStatus,
} from "../models/userModel.js";
import {
  findAllGroups,
  findGroupById,
  updateGroup,
} from "../models/fanGroupModel.js";
import {
  findPosts,
  findPostById,
  updatePostStatus,
} from "../models/postModel.js";
import {
  getAllReports,
  findReportById,
  updateReportStatus,
} from "../models/reportModel.js";
import { removeComment } from "../models/commentModel.js";
import { createNotification } from "../models/notificationModel.js";

function parseId(raw, label = "ID") {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(`Invalid ${label}`, 400);
  }
  return id;
}

export async function getAdminOverview(req, res) {
  const [countsRes, engagementRes, recentReportsRes] = await Promise.all([
    pool.query(`
      SELECT
        (SELECT COUNT(*)::INT FROM users) AS total_users,
        (SELECT COUNT(*)::INT FROM fan_groups WHERE status = 'active') AS active_fandoms,
        (SELECT COUNT(*)::INT FROM posts WHERE created_at >= CURRENT_DATE) AS posts_today,
        (SELECT COUNT(*)::INT FROM reports WHERE status = 'open') AS open_reports,
        (SELECT COUNT(*)::INT FROM posts WHERE status = 'pending') AS pending_posts
    `),
    pool.query(`
      SELECT
        fg.group_id,
        fg.group_name,
        fg.category,
        COUNT(DISTINCT gm.membership_id) FILTER (WHERE gm.status = 'active')::INT AS members,
        COUNT(DISTINCT p.post_id) FILTER (WHERE p.status = 'approved')::INT AS posts
      FROM fan_groups fg
      LEFT JOIN group_members gm ON gm.group_id = fg.group_id
      LEFT JOIN posts p ON p.group_id = fg.group_id
      WHERE fg.status = 'active'
      GROUP BY fg.group_id
      ORDER BY members DESC, posts DESC
      LIMIT 6
    `),
    getAllReports({ status: "open" }),
  ]);

  res.json({
    stats: countsRes.rows[0],
    engagement_by_fandom: engagementRes.rows,
    open_reports: recentReportsRes.slice(0, 10),
  });
}

export async function adminListUsers(req, res) {
  const { q, role, status, limit, offset } = req.query;
  const users = await getAllUsers({
    q,
    role,
    status,
    limit: limit ? Math.min(Number(limit), 100) : 50,
    offset: offset ? Math.max(Number(offset), 0) : 0,
  });
  res.json({ users });
}

export async function adminUpdateUser(req, res) {
  const userId = parseId(req.params.id, "user ID");
  const { role, status } = req.body ?? {};

  const target = await findById(userId);
  if (!target) {
    throw new AppError("User not found", 404);
  }

  if (userId === req.userId && status === "suspended") {
    throw new AppError("You cannot suspend your own admin account", 400);
  }

  if (role !== undefined) {
    if (!["admin", "group_owner", "user"].includes(role)) {
      throw new AppError("Role must be 'admin', 'group_owner', or 'user'", 400);
    }
    await updateUserRole(userId, role);
  }

  if (status !== undefined) {
    if (!["active", "suspended"].includes(status)) {
      throw new AppError("Status must be 'active' or 'suspended'", 400);
    }
    await updateUserStatus(userId, status);
  }

  const updated = await findById(userId);
  res.json({ message: "User updated", user: updated });
}

export async function adminListGroups(req, res) {
  const { q, category, status, limit, offset } = req.query;
  const groups = await findAllGroups({
    q,
    category,
    status: status || "all",
    sort: "newest",
    viewerId: req.userId,
    limit: limit ? Math.min(Number(limit), 100) : 50,
    offset: offset ? Math.max(Number(offset), 0) : 0,
  });
  res.json({ groups });
}

export async function adminUpdateGroupStatus(req, res) {
  const groupId = parseId(req.params.id, "group ID");
  const { status } = req.body ?? {};

  if (!["active", "pending", "archived"].includes(status)) {
    throw new AppError("Status must be 'active', 'pending', or 'archived'", 400);
  }

  const group = await findGroupById(groupId);
  if (!group) {
    throw new AppError("Fan group not found", 404);
  }

  const updated = await updateGroup(groupId, { status });
  res.json({ message: `Fan group status updated to ${status}`, group: updated });
}

export async function adminListModerationPosts(req, res) {
  const status = req.query.status || "pending";
  const posts = await findPosts({ status, limit: 50 });
  res.json({ posts });
}

export async function adminListReports(req, res) {
  const status = req.query.status || "all";
  const reports = await getAllReports({ status });
  res.json({ reports });
}

export async function adminResolveReport(req, res) {
  const reportId = parseId(req.params.id, "report ID");
  const { status, remove_content } = req.body ?? {};

  if (!["resolved", "dismissed"].includes(status)) {
    throw new AppError("Status must be 'resolved' or 'dismissed'", 400);
  }

  const report = await findReportById(reportId);
  if (!report) {
    throw new AppError("Report not found", 404);
  }

  if (status === "resolved" && remove_content) {
    if (report.post_id) {
      const post = await findPostById(report.post_id);
      if (post) {
        await updatePostStatus(report.post_id, "removed");
        await createNotification({
          userId: post.user_id,
          message: `Your post "${post.title}" was removed following a moderation review.`,
          type: "moderation",
        });
      }
    }
    if (report.comment_id) {
      await removeComment(report.comment_id);
    }
  }

  const updated = await updateReportStatus(reportId, status);
  res.json({ message: `Report ${status}`, report: updated });
}
