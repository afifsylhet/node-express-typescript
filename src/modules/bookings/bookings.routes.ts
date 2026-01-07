import { Router } from "express";
import { bookingControllers } from "./bookings.controller";
import auth from "../../middleware/auth";

const router = Router();

// POST /api/v1/bookings - Create booking (Customer or Admin)
router.post("/", auth("customer", "admin"), bookingControllers.createBooking);

// GET /api/v1/bookings - Get all bookings (Role-based: Admin sees all, Customer sees own)
router.get("/", auth("customer", "admin"), bookingControllers.getAllBookings);

// PUT /api/v1/bookings/:bookingId - Update booking status (Role-based)
router.put("/:bookingId", auth("customer", "admin"), bookingControllers.updateBookingStatus);

export default router;
