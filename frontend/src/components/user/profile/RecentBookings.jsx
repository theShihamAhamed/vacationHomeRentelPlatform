import React, { useEffect } from "react";
import BookingCard from "./BookingCard";
import { Clock } from "lucide-react";
import { useBookingStore } from "../../../stores/useBookingStore";

const RecentBookings = () => {
  const { bookings, fetchBookingsByUser, loading } = useBookingStore();

  useEffect(() => {
    fetchBookingsByUser(); // fetch all bookings when component mounts
  }, [fetchBookingsByUser]);

  // ✅ filter only completed and cancelled
  const recentBookings = bookings.filter(
    (b) => b.status === "completed" || b.status === "cancelled"
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Recent Bookings</h1>
          <p className="text-gray-600 mt-1">
            Your completed and cancelled booking history
          </p>
        </div>
        <div className="text-sm text-gray-500">
          {recentBookings.length} past booking
          {recentBookings.length !== 1 ? "s" : ""}
        </div>
      </div>

      {loading ? (
        <div className="text-center text-gray-600">Loading bookings...</div>
      ) : recentBookings.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Clock className="text-gray-400" size={24} />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            No Booking History
          </h3>
          <p className="text-gray-600 mb-6">
            You don’t have any completed or cancelled bookings yet
          </p>
          <button className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors">
            Start Exploring
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {recentBookings.map((booking) => (
            <BookingCard
              key={booking._id}
              booking={booking}
              showCancelButton={false}
              isHistorical={true}
            />
          ))}
        </div>
      )}

      {/* Pagination placeholder */}
      {recentBookings.length > 0 && (
        <div className="flex items-center justify-between bg-white px-4 py-3 rounded-lg border border-gray-200">
          <div className="text-sm text-gray-700">
            Showing <span className="font-medium">1</span> to{" "}
            <span className="font-medium">{recentBookings.length}</span> of{" "}
            <span className="font-medium">{recentBookings.length}</span> results
          </div>
          <div className="flex space-x-2">
            <button className="px-3 py-1 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">
              Previous
            </button>
            <button className="px-3 py-1 text-sm font-medium text-white bg-blue-600 border border-blue-600 rounded-md hover:bg-blue-700">
              1
            </button>
            <button className="px-3 py-1 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50">
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecentBookings;
