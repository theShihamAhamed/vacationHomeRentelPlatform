// stores/useWishlistStore.js
import { create } from "zustand";
import axiosInstance from "../lib/axios.js"; // ✅ same as Auth store

export const useWishlistStore = create((set, get) => ({
  wishlist: [],
  loading: false,
  error: null,

  // 📥 Fetch wishlist
  fetchWishlist: async () => {
    set({ loading: true, error: null });
    try {
      const res = await axiosInstance.get("/wishlist");
      set({ wishlist: res.data.data || [], loading: false });
    } catch (error) {
      set({
        error: error.response?.data?.message || error.message,
        loading: false,
      });
    }
  },

  // ➕ Add to wishlist
  addToWishlist: async (homeId) => {
    try {
      console.log("Adding to wishlist →", homeId); // 👀 check value
      const res = await axiosInstance.post("/wishlist", { homeId });
      set({ wishlist: [...get().wishlist, res.data.data] });
    } catch (error) {
      console.error(
        "Add to wishlist error:",
        error.response?.data || error.message
      );
    }
  },

  // ❌ Remove from wishlist
  removeFromWishlist: async (homeId) => {
    try {
      await axiosInstance.delete(`/wishlist/${homeId}`);
      set({
        wishlist: get().wishlist.filter(
          (item) => (item.homeId?._id || item.homeId) !== homeId
        ),
      });
    } catch (error) {
      console.error(error);
    }
  },

  // 🔀 Reorder wishlist
  reorderWishlist: async (updatedList) => {
    try {
      set({ wishlist: updatedList }); // optimistic update
      const res = await axiosInstance.put("/wishlist/reorder", {
        items: updatedList.map((item, idx) => ({
          homeId: item.homeId?._id || item.homeId,
          priority: idx + 1,
        })),
      });
      set({ wishlist: res.data.data });
    } catch (error) {
      console.error(error);
    }
  },
}));
