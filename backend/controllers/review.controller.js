import Review from "../models/review.model.js";
import Booking from "../models/booking.model.js";
import Home from "../models/home.model.js";
import fs from "fs";
import { v2 as cloudinary } from "cloudinary";

// ➕ Add review for a booking (user only)
export const addReview = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { rating, comment } = JSON.parse(req.body.data); // frontend sends JSON string
    const userId = req.user._id;
    const files = req.files || [];

    // Find booking
    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    // Only booking owner can review
    const bookingUserId = booking.userId || booking.user;
    if (!bookingUserId || bookingUserId.toString() !== userId.toString()) {
      return res
        .status(403)
        .json({ message: "You cannot review this booking" });
    }

    // Check if review already exists
    const existingReview = await Review.findOne({
      booking: bookingId,
      user: userId,
    });
    if (existingReview) {
      return res
        .status(400)
        .json({ message: "You already submitted a review for this booking" });
    }

    // Upload images to Cloudinary
    const imageUploadPromises = files.map((file) =>
      cloudinary.uploader.upload(file.path, { folder: "reviews" })
    );
    const uploadedImages = await Promise.all(imageUploadPromises);
    const imageUrls = uploadedImages.map((img) => img.secure_url);

    // Clean up local files
    files.forEach((file) => fs.unlinkSync(file.path));

    // Create review
    const review = await Review.create({
      booking: bookingId,
      user: userId,
      rating,
      comment,
      images: imageUrls,
    });

    // Update home's rating summary
    const homeId = booking.homeId;
    const stats = await Review.aggregate([
      {
        $lookup: {
          from: "bookings",
          localField: "booking",
          foreignField: "_id",
          as: "booking",
        },
      },
      { $unwind: "$booking" },
      { $match: { "booking.homeId": homeId } },
      {
        $group: {
          _id: "$booking.homeId",
          averageRating: { $avg: "$rating" },
          reviewsCount: { $sum: 1 },
        },
      },
    ]);

    if (stats.length > 0) {
      await Home.findByIdAndUpdate(homeId, {
        averageRating: stats[0].averageRating,
        reviewsCount: stats[0].reviewsCount,
      });
    }

    res.status(201).json({ success: true, data: review });
  } catch (error) {
    console.error(error);
    res.status(400).json({ success: false, message: error.message });
  }
};
// 📖 Get reviews by booking
export const getReviewsByBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const reviews = await Review.find({ booking: bookingId })
      .populate("user", "username profile.profileImage")
      .sort({ createdAt: -1 });

    res.json({ success: true, data: reviews });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// 📖 Get reviews by home
export const getReviewsByHomeId = async (req, res) => {
  try {
    const { homeId } = req.params;

    const bookings = await Booking.find({ homeId }).select("_id");
    const bookingIds = bookings.map((b) => b._id);

    const reviews = await Review.find({ booking: { $in: bookingIds } })
      .populate("user", "username profile.profileImage")
      .sort({ createdAt: -1 });

    res.json({ success: true, data: reviews });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// 📖 Get reviews by logged-in user (for profile page)
export const getReviewsByUser = async (req, res) => {
  try {
    const userId = req.user._id;

    const reviews = await Review.find({ user: userId })
      .populate({
        path: "booking",
        populate: { path: "homeId", select: "title images location price" },
      })
      .sort({ createdAt: -1 });

    res.json({ success: true, data: reviews });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// 📝 Owner reply to review
export const replyToReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { text } = req.body;
    const userId = req.user._id;

    const review = await Review.findById(reviewId).populate({
      path: "booking",
      select: "homeId",
    });
    if (!review) return res.status(404).json({ message: "Review not found" });

    // Check if the current user is the home owner
    const home = await Home.findById(review.booking.homeId);
    if (home.ownerId.toString() !== userId.toString()) {
      return res
        .status(403)
        .json({ message: "You cannot reply to this review" });
    }

    review.ownerReply = {
      text,
      createdAt: new Date(),
    };

    await review.save();
    res.json({ success: true, data: review });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// ✏️ Update review (within 12 hours by review owner)
export const updateReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { rating, comment } = req.body;
    const userId = req.user._id;

    const review = await Review.findById(reviewId);
    if (!review) return res.status(404).json({ message: "Review not found" });

    // Only review owner can update
    if (review.user.toString() !== userId.toString()) {
      return res.status(403).json({ message: "You cannot update this review" });
    }

    // Check 12-hour window
    const createdTime = new Date(review.createdAt).getTime();
    const now = Date.now();
    const twelveHours = 12 * 60 * 60 * 1000;
    if (now - createdTime > twelveHours) {
      return res
        .status(400)
        .json({ message: "Edit window has expired (12 hours)" });
    }

    // Update fields
    if (rating) review.rating = rating;
    if (comment) review.comment = comment;
    await review.save();

    res.json({ success: true, data: review });
  } catch (error) {
    console.error(error);
    res.status(400).json({ success: false, message: error.message });
  }
};

// ❌ Delete review
export const deleteReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const userId = req.user._id;

    const review = await Review.findById(reviewId).populate({
      path: "booking",
      select: "homeId userId",
    });
    if (!review) return res.status(404).json({ message: "Review not found" });

    const home = await Home.findById(review.booking.homeId);

    // Only review owner or home owner can delete
    if (
      review.user.toString() !== userId.toString() &&
      home.ownerId.toString() !== userId.toString()
    ) {
      return res.status(403).json({ message: "You cannot delete this review" });
    }

    await Review.findByIdAndDelete(reviewId);

    // Recalculate home's rating
    const stats = await Review.aggregate([
      {
        $lookup: {
          from: "bookings",
          localField: "booking",
          foreignField: "_id",
          as: "booking",
        },
      },
      { $unwind: "$booking" },
      { $match: { "booking.homeId": review.booking.homeId } },
      {
        $group: {
          _id: "$booking.homeId",
          averageRating: { $avg: "$rating" },
          reviewsCount: { $sum: 1 },
        },
      },
    ]);

    if (stats.length > 0) {
      await Home.findByIdAndUpdate(review.booking.homeId, {
        averageRating: stats[0].averageRating,
        reviewsCount: stats[0].reviewsCount,
      });
    } else {
      await Home.findByIdAndUpdate(review.booking.homeId, {
        averageRating: 0,
        reviewsCount: 0,
      });
    }

    res.json({ success: true, message: "Review deleted" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
