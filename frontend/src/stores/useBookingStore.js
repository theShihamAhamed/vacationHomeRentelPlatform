// stores/useBookingStore.js
import axiosInstance from "../lib/axios.js";
import { create } from "zustand";
import toast from "react-hot-toast";

// Ensure axios always sends cookies (JWT stored in cookies)
axiosInstance.defaults.withCredentials = true;

export const useBookingStore = create((set, get) => ({
  bookings: [],
  loading: false,
  error: null,

  // ✅ Fetch all bookings (admin only)
  fetchAllBookings: async () => {
    set({ loading: true, error: null });
    try {
      const res = await axiosInstance.get("/booking");
      set({ bookings: res.data.data, loading: false });
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      if (error.response?.status === 401)
        toast.error("Unauthorized. Please log in.");
      set({ loading: false, error: message });
      throw new Error(message);
    }
  },

  // ✅ Fetch bookings for a specific home (public for disabling calendar dates)
  fetchBookingsByHomeId: async (homeId) => {
    set({ loading: true, error: null });
    try {
      const res = await axiosInstance.get(`/booking/home/${homeId}`);
      set({ bookings: res.data.data, loading: false });
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      set({ loading: false, error: message });
      throw new Error(message);
    }
  },

  // ✅ Fetch bookings for the logged-in owner
  fetchBookingsForOwner: async () => {
    set({ loading: true, error: null });
    try {
      const res = await axiosInstance.get(`/booking/owner`);
      set({ bookings: res.data.data, loading: false });
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      if (error.response?.status === 403) toast.error("Access denied.");
      set({ loading: false, error: message });
      throw new Error(message);
    }
  },

  // ✅ Fetch bookings for the logged-in user
  fetchBookingsByUser: async () => {
    set({ loading: true, error: null });
    try {
      const res = await axiosInstance.get("/booking/user");
      set({ bookings: res.data.data, loading: false });
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      if (error.response?.status === 401)
        toast.error("Unauthorized. Please log in.");
      else toast.error(message);
      set({ loading: false, error: message });
      throw new Error(message);
    }
  },

  // ✅ Complete a booking (room owner or admin)
  completeBooking: async (bookingId) => {
    set({ loading: true, error: null });
    try {
      const { data } = await axiosInstance.post(
        `/booking/complete/${bookingId}`
      );

      if (data.success) {
        set((state) => ({
          bookings: state.bookings.filter((b) => b._id !== bookingId),
          loading: false,
        }));
        toast.success("Booking marked as completed!");
      }
    } catch (error) {
      const message =
        error.response?.data?.message || "Something went wrong. Try again.";
      if (error.response?.status === 403) toast.error("Access denied.");
      else toast.error(message);
      set({ loading: false, error: message });
      throw new Error(message);
    }
  },

  // ✅ Activate a booking (room owner or admin)
  activateBooking: async (bookingId) => {
    set({ loading: true, error: null });
    try {
      const { data } = await axiosInstance.post(
        `/booking/activate/${bookingId}`
      );

      if (data.success) {
        set((state) => ({
          bookings: state.bookings.map((b) =>
            b._id === bookingId ? { ...b, status: "active" } : b
          ),
          loading: false,
        }));
        toast.success("Booking marked as active (checked in)!");
      }
    } catch (error) {
      const message =
        error.response?.data?.message || "Something went wrong. Try again.";
      if (error.response?.status === 403) toast.error("Access denied.");
      else toast.error(message);
      set({ loading: false, error: message });
      throw new Error(message);
    }
  },

  // ✅ Create new booking (user only)
  createBooking: async (bookingData) => {
    set({ loading: true, error: null });
    try {
      const res = await axiosInstance.post("/booking", bookingData);
      const result = res.data;

      set((state) => ({
        bookings: [...state.bookings, result.data],
        loading: false,
      }));

      toast.success("Booking created successfully!");
      return result;
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Failed to create booking";
      if (error.response?.status === 401)
        toast.error("Unauthorized. Please log in.");
      else toast.error(message);
      set({ loading: false, error: message });
      throw new Error(message);
    }
  },

  // ✅ Get booking by ID (user, owner, or admin)
  getBookingById: async (id) => {
    set({ loading: true, error: null });
    try {
      const res = await axiosInstance.get(`/booking/${id}`);
      set({ loading: false });
      return res.data.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      if (error.response?.status === 403) toast.error("Access denied.");
      else if (error.response?.status === 401)
        toast.error("Unauthorized. Please log in.");
      else toast.error(message);
      set({ loading: false, error: message });
      throw new Error(message);
    }
  },

  // ✅ Delete a booking
  deleteBooking: async (bookingId) => {
    set({ loading: true, error: null });
    try {
      const { data } = await axiosInstance.delete(`/booking/${bookingId}`);

      if (data.success) {
        set((state) => ({
          bookings: state.bookings.filter((b) => b._id !== bookingId),
          loading: false,
        }));
        toast.success("Booking deleted successfully!");
      }
    } catch (error) {
      const message =
        error.response?.data?.message || "Something went wrong. Try again.";
      toast.error(message);
      set({ loading: false, error: message });
      throw new Error(message);
    }
  },
}));
