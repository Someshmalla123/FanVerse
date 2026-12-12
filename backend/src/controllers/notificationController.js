import { AppError } from "../utils/AppError.js";
import {
  getUserNotifications,
  countUnreadNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from "../models/notificationModel.js";

export async function listNotifications(req, res) {
  const unreadOnly = req.query.unreadOnly === "true";
  const [notifications, unreadCount] = await Promise.all([
    getUserNotifications(req.userId, { unreadOnly }),
    countUnreadNotifications(req.userId),
  ]);

  res.json({
    unread_count: unreadCount,
    notifications,
  });
}

export async function readNotification(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("Invalid notification ID", 400);
  }

  const updated = await markNotificationRead(id, req.userId);
  if (!updated) {
    throw new AppError("Notification not found", 404);
  }

  res.json({ message: "Notification marked as read", notification: updated });
}

export async function readAllNotifications(req, res) {
  await markAllNotificationsRead(req.userId);
  res.json({ message: "All notifications marked as read" });
}
