import { Router } from "express";
import {
  listPosts,
  listPendingPosts,
  getPost,
  createNewPost,
  moderatePost,
  editPost,
  removePost,
} from "../controllers/postController.js";
import {
  listComments,
  addComment,
} from "../controllers/commentController.js";
import { protect, optionalAuth, authorize } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", optionalAuth, listPosts);
router.get("/pending", protect, authorize("group_owner", "admin"), listPendingPosts);
router.get("/:id", optionalAuth, getPost);

router.post("/", protect, createNewPost);
router.patch("/:id/moderate", protect, authorize("group_owner", "admin"), moderatePost);
router.put("/:id", protect, editPost);
router.delete("/:id", protect, removePost);

router.get("/:id/comments", listComments);
router.post("/:id/comments", protect, addComment);

export default router;
