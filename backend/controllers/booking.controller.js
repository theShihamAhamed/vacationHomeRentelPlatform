import mongoose from "mongoose";
import Booking from "../models/booking.model.js";
import Home from "../models/home.model.js";
import { LedgerEntry } from "../models/ledger.model.js";

// ➕ Create new booking
export const createBooking = async (req, res) => {
  try {
    const { homeId, bookedDates, startDate, endDate } = req.body;
    const userId = req.user._id; // ✅ from verifyToken

    if (!bookedDates?.length || !startDate || !endDate) {
      return res
        .status(400)
        .json({ message: "All required fields must be provided" });
    }

    const home = await Home.findById(homeId);
    if (!home) return res.status(404).json({ message: "Home not found" });

    // Convert bookedDates
    const bookedDatesISO = bookedDates.map((d) => new Date(d));

    // Check overlap
    const overlap = await Booking.findOne({
      homeId,
      bookedDates: { $in: bookedDatesISO },
      status: { $ne: "cancelled" },
    });
    if (overlap) {
      return res
        .status(409)
        .json({ message: "Selected dates are already booked" });
    }

    const nights = bookedDates.length;
    const totalPrice = nights * home.price;

    const booking = await Booking.create({
      homeId,
      userId,
      bookedDates: bookedDatesISO,
      checkInDate: new Date(startDate),
      checkOutDate: new Date(endDate),
      totalPrice,
      status: "pending",
    });

    // Ledger entry (escrow)
    await LedgerEntry.create({
      bookingId: booking._id,
      type: "escrow_account",
      debit: 0,
      credit: totalPrice,
      accounts: { from: "customer_wallet", to: "escrow_account" },
      note: "Payment held in escrow until checkout",
    });

    res
      .status(201)
      .json({ message: "Booking created successfully", data: booking });
  } catch (err) {
    console.error("createBooking error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// 📋 Get all bookings (admin only)
export const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find().populate(
      "homeId",
      "title price location"
    );
    res.json({ data: bookings });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

// 📋 Get booking by ID
export const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate("homeId");
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    // ✅ Only allow owner of booking, admin, or roomOwner of that home
    if (
      String(booking.userId) !== String(req.user._id) &&
      req.user.role !== "admin" &&
      String(booking.homeId.ownerId) !== String(req.user._id)
    ) {
      return res
        .status(403)
        .json({ message: "Unauthorized to view this booking" });
    }

    res.json({ data: booking });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

// 📋 Get bookings for a specific home
export const getBookingsByHomeId = async (req, res) => {
  try {
    const bookings = await Booking.find({
      homeId: req.params.homeId,
      status: { $ne: "cancelled" },
    }).select("bookedDates -_id");

    res.json({ data: bookings });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

// 📋 Get bookings for logged-in user
export const getBookingsByUser = async (req, res) => {
  try {
    const userId = req.user._id;
    const bookings = await Booking.find({ userId })
      .populate("homeId", "title price location images")
      .sort({ createdAt: -1 });

    res.json({ success: true, data: bookings });
  } catch (err) {
    console.error("getBookingsByUser error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ❌ Cancel booking (user or admin)
export const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    if (
      String(booking.userId) !== String(req.user._id) &&
      req.user.role !== "admin"
    ) {
      return res
        .status(403)
        .json({ message: "Unauthorized to cancel this booking" });
    }

    booking.status = "cancelled";
    booking.refundReason = req.body.refundReason || "No reason provided";
    await booking.save();

    res.json({ message: "Booking cancelled successfully", data: booking });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Complete booking (owner or admin)
export const completeBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const booking = await Booking.findById(id).populate("homeId");
    if (!booking)
      return res
        .status(404)
        .json({ success: false, message: "Booking not found" });
    if (booking.status === "completed") {
      return res
        .status(400)
        .json({ success: false, message: "Booking already completed" });
    }

    if (
      String(booking.homeId.ownerId) !== String(req.user._id) &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized to complete this booking",
      });
    }

    const commissionRate = 0.1;
    const commissionAmount = booking.totalPrice * commissionRate;
    const payoutToOwner = booking.totalPrice - commissionAmount;
    const ownerId = booking.homeId.ownerId;

    await LedgerEntry.create({
      bookingId: booking._id,
      ownerId,
      type: "payout_owner",
      debit: 0,
      credit: payoutToOwner,
      accounts: { from: "escrow_account", to: "owner_wallet" },
      note: "Owner payout after successful checkout",
    });

    await LedgerEntry.create({
      bookingId: booking._id,
      type: "commission_income",
      debit: 0,
      credit: commissionAmount,
      accounts: { from: "escrow_account", to: "platform_wallet" },
      note: "Commission collected by platform",
    });

    booking.status = "completed";
    await booking.save();

    res.json({ success: true, booking, payoutToOwner, commissionAmount });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Failed to complete booking" });
  }
};

// ✅ Activate booking (guests checked in)
export const activateBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const booking = await Booking.findById(id).populate("homeId");
    if (!booking) {
      return res
        .status(404)
        .json({ success: false, message: "Booking not found" });
    }

    if (booking.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending bookings can be activated",
      });
    }

    if (
      String(booking.homeId.ownerId) !== String(req.user._id) &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized to activate this booking",
      });
    }

    booking.status = "active";
    await booking.save();

    res.json({ success: true, booking });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Failed to activate booking" });
  }
};

// 📋 Get bookings for logged-in owner (roomOwner only)
export const getBookingsForOwner = async (req, res) => {
  try {
    const ownerId = req.user._id; // ✅ taken from middleware
    const homes = await Home.find({ ownerId }).select("_id");

    if (!homes.length) {
      return res.status(404).json({ message: "No homes found for this owner" });
    }

    const homeIds = homes.map((h) => h._id);
    const bookings = await Booking.find({ homeId: { $in: homeIds } })
      .populate("homeId", "title location price")
      .sort({ createdAt: -1 });

    res.json({ data: bookings });
  } catch (err) {
    console.error("getBookingsForOwner error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ❌ Delete booking (owner of home or admin)
export const deleteBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const booking = await Booking.findById(id).populate("homeId");

    if (!booking) {
      return res
        .status(404)
        .json({ success: false, message: "Booking not found" });
    }

    // Only booking owner, home owner, or admin can delete
    if (
      String(booking.userId) !== String(req.user._id) &&
      String(booking.homeId.ownerId) !== String(req.user._id) &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized to delete this booking",
      });
    }

    await booking.deleteOne();

    res.json({ success: true, message: "Booking deleted successfully" });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ success: false, message: "Failed to delete booking" });
  }
};
