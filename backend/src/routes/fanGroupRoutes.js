import { Router } from "express";
import {
  listGroups,
  getGroup,
  createFanGroup,
  updateFanGroup,
  removeFanGroup,
  joinFanGroup,
  leaveFanGroup,
  listGroupMembers,
  moderateGroupMember,
} from "../controllers/fanGroupController.js";
import { protect, optionalAuth } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", optionalAuth, listGroups);
router.get("/:id", optionalAuth, getGroup);
router.post("/", protect, createFanGroup);
router.put("/:id", protect, updateFanGroup);
router.delete("/:id", protect, removeFanGroup);

router.post("/:id/join", protect, joinFanGroup);
router.delete("/:id/leave", protect, leaveFanGroup);
router.get("/:id/members", listGroupMembers);
router.patch("/:id/members/:userId", protect, moderateGroupMember);

export default router;
