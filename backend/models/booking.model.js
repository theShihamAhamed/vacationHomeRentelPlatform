import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    homeId: { type: mongoose.Schema.Types.ObjectId, ref: "Home", required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    bookedDates: [{ type: Date, required: true }],
    checkInDate: { type: Date, required: true },
    checkOutDate: { type: Date, required: true },

    totalPrice: { type: Number, required: true },

    status: {
      type: String,
      enum: ["pending", "active", "completed", "cancelled", "refunded"],
      default: "pending",
    },

    refundReason: { type: String },
  },
  { timestamps: true }
);

export default mongoose.models.Booking || mongoose.model("Booking", bookingSchema);
