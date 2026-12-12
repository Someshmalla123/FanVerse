import { Router } from "express";
import {
  listFavorites,
  saveFavorite,
  deleteFavorite,
} from "../controllers/favoriteController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect);

router.get("/", listFavorites);
router.post("/:groupId", saveFavorite);
router.delete("/:groupId", deleteFavorite);

export default router;
