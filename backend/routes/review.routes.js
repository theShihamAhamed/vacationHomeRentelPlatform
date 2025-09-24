import express from "express";
import multer from "multer";
import {
  addReview,
  getReviewsByBooking,
  deleteReview,
  getReviewsByHomeId,
  replyToReview,
  getReviewsByUser,
  updateReview,
} from "../controllers/review.controller.js";
import { verifyToken } from "../middleware/auth.middleware.js";

const router = express.Router();
const upload = multer({ dest: "uploads/" });

// Add review (user only) with images
router.post("/:bookingId", verifyToken, upload.array("images", 5), addReview);

// Get reviews for a home
router.get("/home/:homeId", getReviewsByHomeId);

// Get reviews for a booking
router.get("/booking/:bookingId", getReviewsByBooking);

router.get("/user", verifyToken, getReviewsByUser);

// Owner reply to review
router.put("/:reviewId/reply", verifyToken, replyToReview);

// Update review (user only)
router.put("/:reviewId", verifyToken, updateReview);

// Delete review
router.delete("/:reviewId", verifyToken, deleteReview);

export default router;
