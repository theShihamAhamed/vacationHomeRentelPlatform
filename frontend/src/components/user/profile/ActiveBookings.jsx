import React, { useEffect, useState } from "react";
import BookingCard from "./BookingCard";
import CancelBookingModal from "./CancelBookingModal";
import { useBookingStore } from "../../../stores/useBookingStore.js";
import { Calendar } from "lucide-react";

const ActiveBookings = () => {
  const { bookings, fetchBookingsByUser, deleteBooking, loading } =
    useBookingStore();
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);

  // Fetch bookings on mount
  useEffect(() => {
    fetchBookingsByUser();
  }, [fetchBookingsByUser]);

  // Filter only active or pending bookings
  const activeBookings = bookings.filter(
    (b) => b.status === "active" || b.status === "pending"
  );

  const handleCancelClick = (booking) => {
    setSelectedBooking(booking);
    setShowCancelModal(true);
  };

  const handleCancelConfirm = async () => {
    if (selectedBooking) {
      await deleteBooking(selectedBooking._id);
      setShowCancelModal(false);
      setSelectedBooking(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Active Bookings</h1>
          <p className="text-gray-600 mt-1">
            Manage your upcoming reservations
          </p>
        </div>
        <div className="text-sm text-gray-500">
          {activeBookings.length} active booking
          {activeBookings.length !== 1 ? "s" : ""}
        </div>
      </div>

      {loading ? (
        <div className="text-center text-gray-600 py-20">
          Loading bookings...
        </div>
      ) : activeBookings.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Calendar className="text-gray-400" size={24} />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            No Active Bookings
          </h3>
          <p className="text-gray-600 mb-6">
            You don't have any upcoming reservations
          </p>
          <button className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors">
            Browse Properties
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {activeBookings.map((booking) => (
            <BookingCard
              key={booking._id}
              booking={booking}
              onCancel={handleCancelClick}
              showCancelButton={true}
            />
          ))}
        </div>
      )}

      {showCancelModal && (
        <CancelBookingModal
          booking={selectedBooking}
          onClose={() => setShowCancelModal(false)}
          onConfirm={handleCancelConfirm}
        />
      )}
    </div>
  );
};

export default ActiveBookings;
