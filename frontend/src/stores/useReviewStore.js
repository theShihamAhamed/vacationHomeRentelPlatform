import axiosInstance from "../lib/axios.js";
import { create } from "zustand";
import toast from "react-hot-toast";

export const useReviewStore = create((set) => ({
  reviews: [],
  loading: false,
  error: null,

  // Fetch reviews for a booking
  fetchReviewsByBooking: async (bookingId) => {
    set({ loading: true, error: null });
    try {
      const res = await axiosInstance.get(`/reviews/booking/${bookingId}`);
      set({ reviews: res.data.data, loading: false });
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      set({ loading: false, error: message });
      // ❌ no toast (background load)
    }
  },

  // Fetch reviews for a home
  fetchReviewsByHome: async (homeId) => {
    set({ loading: true, error: null });
    try {
      const res = await axiosInstance.get(`/reviews/home/${homeId}`);
      set({ reviews: res.data.data, loading: false });
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      set({ loading: false, error: message });
      // ❌ no toast (background load)
    }
  },

  // Fetch reviews by logged-in user
  fetchReviewsByUser: async () => {
    set({ loading: true, error: null });
    try {
      const res = await axiosInstance.get("/reviews/user");
      set({ reviews: res.data.data, loading: false });
      // ❌ no toast (background load)
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      set({ loading: false, error: message });
      // ❌ no toast
    }
  },

  // ➕ Add a review
  addReview: async (bookingId, formData) => {
    set({ loading: true, error: null });
    try {
      const res = await axiosInstance.post(`/reviews/${bookingId}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      set((state) => ({
        reviews: [...state.reviews, res.data.data],
        loading: false,
      }));
      toast.success("✅ Review added successfully!");
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      set({ loading: false, error: message });
      toast.error(`❌ Failed to add review: ${message}`);
    }
  },

  // 💬 Owner reply
  replyToReview: async (reviewId, replyText) => {
    set({ loading: true, error: null });
    try {
      const res = await axiosInstance.put(`/reviews/${reviewId}/reply`, {
        text: replyText,
      });
      set((state) => ({
        reviews: state.reviews.map((r) =>
          r._id === reviewId ? res.data.data : r
        ),
        loading: false,
      }));
      toast.success("💬 Reply posted!");
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      set({ loading: false, error: message });
      toast.error(`❌ Failed to reply: ${message}`);
    }
  },

  // ✏️ Update a review
  updateReview: async (reviewId, updatedData) => {
    set({ loading: true, error: null });
    try {
      const res = await axiosInstance.put(`/reviews/${reviewId}`, updatedData);
      set((state) => ({
        reviews: state.reviews.map((r) =>
          r._id === reviewId ? res.data.data : r
        ),
        loading: false,
      }));
      toast.success("✏️ Review updated!");
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      set({ loading: false, error: message });
      toast.error(`❌ Failed to update review: ${message}`);
    }
  },

  // 🗑️ Delete a review
  deleteReview: async (reviewId) => {
    set({ loading: true, error: null });
    try {
      await axiosInstance.delete(`/reviews/${reviewId}`);
      set((state) => ({
        reviews: state.reviews.filter((r) => r._id !== reviewId),
        loading: false,
      }));
      toast.success("🗑️ Review deleted!");
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      set({ loading: false, error: message });
      toast.error(`❌ Failed to delete review: ${message}`);
    }
  },
}));
