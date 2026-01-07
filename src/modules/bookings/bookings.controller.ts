import { Request, Response } from "express";
import { bookingServices } from "./bookings.service";

const createBooking = async (req: Request, res: Response) => {
    try {
        const { customer_id, vehicle_id, rent_start_date, rent_end_date } = req.body;

        // Validate required fields
        if (!customer_id || !vehicle_id || !rent_start_date || !rent_end_date) {
            return res.status(400).json({
                success: false,
                message: "Missing required fields",
                errors: "customer_id, vehicle_id, rent_start_date, and rent_end_date are required",
            });
        }

        const result = await bookingServices.createBooking({
            customer_id,
            vehicle_id,
            rent_start_date,
            rent_end_date,
        });

        res.status(201).json({
            success: true,
            message: "Booking created successfully",
            data: result,
        });
    } catch (err: any) {
        // Handle specific errors
        if (
            err.message === "Vehicle not found" ||
            err.message === "Vehicle is not available for booking"
        ) {
            return res.status(400).json({
                success: false,
                message: err.message,
                errors: err.message,
            });
        }

        if (err.message === "End date must be after start date") {
            return res.status(400).json({
                success: false,
                message: "Invalid date range",
                errors: err.message,
            });
        }

        res.status(500).json({
            success: false,
            message: "Failed to create booking",
            errors: err.message,
        });
    }
};

const getAllBookings = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.id;
        const userRole = req.user?.role;

        if (!userId || !userRole) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized",
                errors: "User authentication required",
            });
        }

        const result = await bookingServices.getAllBookings(userId, userRole);

        const message =
            userRole === "admin"
                ? "Bookings retrieved successfully"
                : "Your bookings retrieved successfully";

        res.status(200).json({
            success: true,
            message,
            data: result,
        });
    } catch (err: any) {
        res.status(500).json({
            success: false,
            message: "Failed to retrieve bookings",
            errors: err.message,
        });
    }
};

const updateBookingStatus = async (req: Request, res: Response) => {
    try {
        const bookingId = parseInt(req.params.bookingId!);
        const { status } = req.body;
        const userId = req.user?.id;
        const userRole = req.user?.role;

        // Validate required fields
        if (!status) {
            return res.status(400).json({
                success: false,
                message: "Missing required fields",
                errors: "status is required",
            });
        }

        if (!userId || !userRole) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized",
                errors: "User authentication required",
            });
        }

        // Validate status values
        const validStatuses = ["cancelled", "returned"];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid status",
                errors: "Status must be either 'cancelled' or 'returned'",
            });
        }

        const result = await bookingServices.updateBookingStatus(
            bookingId,
            status,
            userId,
            userRole
        );

        let message = "";
        if (status === "cancelled") {
            message = "Booking cancelled successfully";
        } else if (status === "returned") {
            message = "Booking marked as returned. Vehicle is now available";
        }

        res.status(200).json({
            success: true,
            message,
            data: result,
        });
    } catch (err: any) {
        // Handle specific errors
        if (err.message === "Booking not found") {
            return res.status(404).json({
                success: false,
                message: err.message,
                errors: err.message,
            });
        }

        if (
            err.message === "You can only cancel your own bookings" ||
            err.message === "Unauthorized"
        ) {
            return res.status(403).json({
                success: false,
                message: "Forbidden",
                errors: err.message,
            });
        }

        if (
            err.message === "Customers can only cancel bookings" ||
            err.message === "Cannot cancel booking after the start date" ||
            err.message === "Only active bookings can be cancelled" ||
            err.message === "Invalid status for admin update" ||
            err.message === "Only active bookings can be marked as returned"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid operation",
                errors: err.message,
            });
        }

        res.status(500).json({
            success: false,
            message: "Failed to update booking",
            errors: err.message,
        });
    }
};

export const bookingControllers = {
    createBooking,
    getAllBookings,
    updateBookingStatus,
};
