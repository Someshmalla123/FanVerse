import { AppError } from "../utils/AppError.js";
import { validateComment } from "../utils/validator.js";
import { findPostById } from "../models/postModel.js";
import {
  getCommentsByPostId,
  findCommentById,
  createComment,
  removeComment,
} from "../models/commentModel.js";
import { createNotification } from "../models/notificationModel.js";
import { awardPointsAndCheckBadges } from "../models/badgeModel.js";

function parseId(raw, label) {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(`Invalid ${label}`, 400);
  }
  return id;
}

export async function listComments(req, res) {
  const postId = parseId(req.params.id, "post ID");
  const post = await findPostById(postId);
  if (!post || post.status !== "approved") {
    throw new AppError("Post not found", 404);
  }

  const comments = await getCommentsByPostId(postId);
  res.json({ comments });
}

export async function addComment(req, res) {
  const postId = parseId(req.params.id, "post ID");
  const error = validateComment(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const post = await findPostById(postId);
  if (!post || post.status !== "approved") {
    throw new AppError("Post not found", 404);
  }

  const comment = await createComment({
    postId,
    userId: req.userId,
    commentText: req.body.comment_text.trim(),
  });

  if (post.user_id !== req.userId) {
    await createNotification({
      userId: post.user_id,
      message: `${req.user.username} replied to your post "${post.title}"`,
      type: "reply",
    });
  }

  const earnedBadges = await awardPointsAndCheckBadges(req.userId, 5);

  res.status(201).json({
    message: "Comment added",
    comment,
    earned_badges: earnedBadges,
  });
}

export async function deleteComment(req, res) {
  const commentId = parseId(req.params.commentId, "comment ID");
  const comment = await findCommentById(commentId);
  if (!comment || comment.status === "removed") {
    throw new AppError("Comment not found", 404);
  }

  if (
    req.userRole !== "admin" &&
    comment.user_id !== req.userId &&
    comment.group_owner_id !== req.userId
  ) {
    throw new AppError("You do not have permission to delete this comment", 403);
  }

  await removeComment(commentId);
  res.json({ message: "Comment removed" });
}
