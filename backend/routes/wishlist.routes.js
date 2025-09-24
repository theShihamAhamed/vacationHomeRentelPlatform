// routes/wishlist.routes.js
import express from "express";
import {
  addToWishlist,
  getWishlist,
  reorderWishlist,
  removeFromWishlist,
} from "../controllers/wishlist.controller.js";
import { verifyToken } from "../middleware/auth.middleware.js";

const router = express.Router();

// ✅ protect routes
router.post("/", verifyToken, addToWishlist);
router.get("/", verifyToken, getWishlist);
router.put("/reorder", verifyToken, reorderWishlist);
router.delete("/:homeId", verifyToken, removeFromWishlist);

export default router;
