import { AppError } from "../utils/AppError.js";
import { validateReport } from "../utils/validator.js";
import { findPostById } from "../models/postModel.js";
import { findCommentById } from "../models/commentModel.js";
import { createReport } from "../models/reportModel.js";

export async function submitReport(req, res) {
  const error = validateReport(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const postId = req.body.post_id ? Number(req.body.post_id) : null;
  const commentId = req.body.comment_id ? Number(req.body.comment_id) : null;

  if (postId) {
    const post = await findPostById(postId);
    if (!post) {
      throw new AppError("Reported post not found", 404);
    }
  }

  if (commentId) {
    const comment = await findCommentById(commentId);
    if (!comment) {
      throw new AppError("Reported comment not found", 404);
    }
  }

  const report = await createReport({
    userId: req.userId,
    postId,
    commentId,
    reason: req.body.reason.trim(),
  });

  res.status(201).json({
    message: "Report submitted for admin review",
    report,
  });
}
