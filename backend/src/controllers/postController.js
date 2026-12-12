import { AppError } from "../utils/AppError.js";
import { validatePost } from "../utils/validator.js";
import { findGroupById } from "../models/fanGroupModel.js";
import { findMembership } from "../models/groupMemberModel.js";
import {
  findPosts,
  findPendingPostsForOwner,
  findPostById,
  createPost,
  updatePost,
  updatePostStatus,
  deletePost,
} from "../models/postModel.js";
import { getCommentsByPostId } from "../models/commentModel.js";
import { createNotification } from "../models/notificationModel.js";
import { awardPointsAndCheckBadges } from "../models/badgeModel.js";

function parseId(raw, label = "post ID") {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(`Invalid ${label}`, 400);
  }
  return id;
}

export async function listPosts(req, res) {
  const { groupId, q, feed, limit, offset } = req.query;
  const parsedGroupId = groupId ? parseId(groupId, "groupId") : null;
  const feedForUserId = feed === "my" && req.userId ? req.userId : null;

  const posts = await findPosts({
    groupId: parsedGroupId,
    status: "approved",
    q,
    feedForUserId,
    limit: limit ? Math.min(Number(limit), 100) : 20,
    offset: offset ? Math.max(Number(offset), 0) : 0,
  });

  res.json({ posts });
}

export async function listPendingPosts(req, res) {
  const isAdmin = req.userRole === "admin";
  const posts = await findPendingPostsForOwner(req.userId, isAdmin);
  res.json({ posts });
}

export async function getPost(req, res) {
  const postId = parseId(req.params.id);
  const post = await findPostById(postId);
  if (!post) {
    throw new AppError("Post not found", 404);
  }

  const canSeeUnapproved =
    req.userId &&
    (req.userRole === "admin" ||
      post.user_id === req.userId ||
      post.group_owner_id === req.userId);

  if (post.status !== "approved" && !canSeeUnapproved) {
    throw new AppError("Post not found", 404);
  }

  const comments = await getCommentsByPostId(postId);
  res.json({ post, comments });
}

export async function createNewPost(req, res) {
  const error = validatePost(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const groupId = Number(req.body.group_id);
  const group = await findGroupById(groupId);
  if (!group || group.status !== "active") {
    throw new AppError("Fan group not found", 404);
  }

  const membership = await findMembership(req.userId, groupId);
  if (membership?.status === "banned") {
    throw new AppError("You are banned from posting in this fan group", 403);
  }

  const isGroupOwnerOrAdmin =
    req.userRole === "admin" || group.owner_id === req.userId;

  // Proposal Feature #4: Posts by regular users require group owner approval
  const initialStatus = isGroupOwnerOrAdmin ? "approved" : "pending";

  const post = await createPost({
    userId: req.userId,
    groupId,
    title: req.body.title.trim(),
    content: req.body.content.trim(),
    image: req.body.image ?? null,
    status: initialStatus,
  });

  if (initialStatus === "pending") {
    await createNotification({
      userId: group.owner_id,
      message: `${req.user.username} submitted a post "${post.title}" for approval in ${group.group_name}.`,
      type: "post_pending",
    });
  } else {
    await awardPointsAndCheckBadges(req.userId, 15);
  }

  res.status(201).json({
    message:
      initialStatus === "approved"
        ? "Post published"
        : "Post submitted and awaiting group owner approval",
    post,
  });
}

export async function moderatePost(req, res) {
  const postId = parseId(req.params.id);
  const { status } = req.body ?? {};

  if (!["approved", "rejected", "removed"].includes(status)) {
    throw new AppError("Status must be 'approved', 'rejected', or 'removed'", 400);
  }

  const post = await findPostById(postId);
  if (!post) {
    throw new AppError("Post not found", 404);
  }

  if (req.userRole !== "admin" && post.group_owner_id !== req.userId) {
    throw new AppError("Only the group owner or an admin can moderate this post", 403);
  }

  const wasAlreadyApproved = post.status === "approved";
  const updated = await updatePostStatus(postId, status);

  if (status === "approved" && !wasAlreadyApproved) {
    await awardPointsAndCheckBadges(post.user_id, 15);
    await createNotification({
      userId: post.user_id,
      message: `Your post "${post.title}" in ${post.group_name} was approved!`,
      type: "post_approved",
    });
  } else if (status === "rejected" || status === "removed") {
    await createNotification({
      userId: post.user_id,
      message: `Your post "${post.title}" in ${post.group_name} was ${status}.`,
      type: "post_moderated",
    });
  }

  res.json({ message: `Post ${status}`, post: updated });
}

export async function editPost(req, res) {
  const postId = parseId(req.params.id);
  const post = await findPostById(postId);
  if (!post) {
    throw new AppError("Post not found", 404);
  }

  if (
    req.userRole !== "admin" &&
    post.user_id !== req.userId &&
    post.group_owner_id !== req.userId
  ) {
    throw new AppError("You do not have permission to edit this post", 403);
  }

  const updates = {};
  if (req.body.title !== undefined) {
    if (typeof req.body.title !== "string" || req.body.title.trim().length < 2) {
      throw new AppError("Post title must be at least 2 characters", 400);
    }
    updates.title = req.body.title.trim();
  }
  if (req.body.content !== undefined) {
    if (typeof req.body.content !== "string" || !req.body.content.trim()) {
      throw new AppError("Post content cannot be empty", 400);
    }
    updates.content = req.body.content.trim();
  }
  if (req.body.image !== undefined) {
    updates.image = req.body.image;
  }

  const updated = await updatePost(postId, updates);
  res.json({ message: "Post updated", post: updated });
}

export async function removePost(req, res) {
  const postId = parseId(req.params.id);
  const post = await findPostById(postId);
  if (!post) {
    throw new AppError("Post not found", 404);
  }

  if (
    req.userRole !== "admin" &&
    post.user_id !== req.userId &&
    post.group_owner_id !== req.userId
  ) {
    throw new AppError("You do not have permission to delete this post", 403);
  }

  await deletePost(postId);
  res.json({ message: "Post deleted" });
}
