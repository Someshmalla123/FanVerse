import { Router } from "express";
import {
  getAdminOverview,
  adminListUsers,
  adminUpdateUser,
  adminListGroups,
  adminUpdateGroupStatus,
  adminListModerationPosts,
  adminListReports,
  adminResolveReport,
} from "../controllers/adminController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect, authorize("admin"));

router.get("/overview", getAdminOverview);
router.get("/users", adminListUsers);
router.patch("/users/:id", adminUpdateUser);
router.get("/groups", adminListGroups);
router.patch("/groups/:id/status", adminUpdateGroupStatus);
router.get("/moderation/posts", adminListModerationPosts);
router.get("/reports", adminListReports);
router.patch("/reports/:id", adminResolveReport);

export default router;
