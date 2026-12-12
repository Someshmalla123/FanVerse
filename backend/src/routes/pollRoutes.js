import { Router } from "express";
import {
  listPolls,
  getPoll,
  createNewPoll,
  voteOnPoll,
  closeExistingPoll,
} from "../controllers/pollController.js";
import { protect, optionalAuth, authorize } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", optionalAuth, listPolls);
router.get("/:id", optionalAuth, getPoll);

router.post("/", protect, authorize("group_owner", "admin"), createNewPoll);
router.post("/:id/vote", protect, voteOnPoll);
router.patch("/:id/close", protect, authorize("group_owner", "admin"), closeExistingPoll);

export default router;
