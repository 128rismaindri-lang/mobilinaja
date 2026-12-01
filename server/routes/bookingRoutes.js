import express from "express";
import {
  createBooking, getMyBookings, cancelMyBooking,
  getAllBookingsAdmin, changeBookingStatus, getDashboardData,
} from "../controllers/bookingController.js";
import { protect, ownerOnly } from "../middleware/auth.js";

const bookingRouter = express.Router();

// Khusus admin
bookingRouter.get("/admin/semua", protect, ownerOnly, getAllBookingsAdmin);
bookingRouter.get("/admin/ringkasan", protect, ownerOnly, getDashboardData);
bookingRouter.patch("/:id/status", protect, ownerOnly, changeBookingStatus);

// Pelanggan
bookingRouter.post("/", protect, createBooking);
bookingRouter.get("/saya", protect, getMyBookings);
bookingRouter.patch("/:id/batal", protect, cancelMyBooking);

export default bookingRouter;