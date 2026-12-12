import { Router } from "express";
import {
  listBadges,
  myBadges,
  leaderboard,
} from "../controllers/badgeController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", listBadges);
router.get("/leaderboard", leaderboard);
router.get("/me", protect, myBadges);

export default router;
