import { Router } from "express";
import {
  register,
  login,
  me,
  updateMe,
  logout,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);
router.get("/me", protect, me);
router.patch("/me", protect, updateMe);

export default router;
