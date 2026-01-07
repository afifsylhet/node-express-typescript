import { pool } from "../../config/db";

const createBooking = async (payload: {
    customer_id: number;
    vehicle_id: number;
    rent_start_date: string;
    rent_end_date: string;
}) => {
    const { customer_id, vehicle_id, rent_start_date, rent_end_date } = payload;

    // Check vehicle availability
    const vehicleCheck = await pool.query(
        `SELECT id, vehicle_name, daily_rent_price, availability_status 
         FROM vehicles 
         WHERE id = $1`,
        [vehicle_id]
    );

    if (vehicleCheck.rows.length === 0) {
        throw new Error("Vehicle not found");
    }

    if (vehicleCheck.rows[0].availability_status !== "available") {
        throw new Error("Vehicle is not available for booking");
    }

    // Calculate duration and total price
    const startDate = new Date(rent_start_date);
    const endDate = new Date(rent_end_date);
    const duration = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));

    if (duration <= 0) {
        throw new Error("End date must be after start date");
    }

    const totalPrice = vehicleCheck.rows[0].daily_rent_price * duration;

    // Start transaction
    const client = await pool.connect();
    try {
        await client.query("BEGIN");

        // Create booking
        const bookingResult = await client.query(
            `INSERT INTO bookings 
             (customer_id, vehicle_id, rent_start_date, rent_end_date, total_price, status) 
             VALUES ($1, $2, $3, $4, $5, 'active') 
             RETURNING *`,
            [customer_id, vehicle_id, rent_start_date, rent_end_date, totalPrice]
        );

        // Update vehicle status to booked
        await client.query(
            `UPDATE vehicles 
             SET availability_status = 'booked', updated_at = NOW() 
             WHERE id = $1`,
            [vehicle_id]
        );

        await client.query("COMMIT");

        // Return booking with vehicle info
        const result = {
            ...bookingResult.rows[0],
            vehicle: {
                vehicle_name: vehicleCheck.rows[0].vehicle_name,
                daily_rent_price: vehicleCheck.rows[0].daily_rent_price,
            },
        };

        return result;
    } catch (err) {
        await client.query("ROLLBACK");
        throw err;
    } finally {
        client.release();
    }
};

const getAllBookings = async (userId: number, userRole: string) => {
    let query = "";
    let params: any[] = [];

    if (userRole === "admin") {
        // Admin sees all bookings with customer and vehicle details
        query = `
            SELECT 
                b.id,
                b.customer_id,
                b.vehicle_id,
                b.rent_start_date,
                b.rent_end_date,
                b.total_price,
                b.status,
                u.name as customer_name,
                u.email as customer_email,
                v.vehicle_name,
                v.registration_number
            FROM bookings b
            JOIN users u ON b.customer_id = u.id
            JOIN vehicles v ON b.vehicle_id = v.id
            ORDER BY b.created_at DESC
        `;
    } else {
        // Customer sees only their own bookings
        query = `
            SELECT 
                b.id,
                b.vehicle_id,
                b.rent_start_date,
                b.rent_end_date,
                b.total_price,
                b.status,
                v.vehicle_name,
                v.registration_number,
                v.type
            FROM bookings b
            JOIN vehicles v ON b.vehicle_id = v.id
            WHERE b.customer_id = $1
            ORDER BY b.created_at DESC
        `;
        params = [userId];
    }

    const result = await pool.query(query, params);

    // Format the response based on role
    if (userRole === "admin") {
        return result.rows.map((row) => ({
            id: row.id,
            customer_id: row.customer_id,
            vehicle_id: row.vehicle_id,
            rent_start_date: row.rent_start_date,
            rent_end_date: row.rent_end_date,
            total_price: row.total_price,
            status: row.status,
            customer: {
                name: row.customer_name,
                email: row.customer_email,
            },
            vehicle: {
                vehicle_name: row.vehicle_name,
                registration_number: row.registration_number,
            },
        }));
    } else {
        return result.rows.map((row) => ({
            id: row.id,
            vehicle_id: row.vehicle_id,
            rent_start_date: row.rent_start_date,
            rent_end_date: row.rent_end_date,
            total_price: row.total_price,
            status: row.status,
            vehicle: {
                vehicle_name: row.vehicle_name,
                registration_number: row.registration_number,
                type: row.type,
            },
        }));
    }
};

const updateBookingStatus = async (
    bookingId: number,
    status: string,
    userId: number,
    userRole: string
) => {
    // Get booking details
    const bookingCheck = await pool.query(
        `SELECT b.*, v.id as vehicle_id, v.availability_status 
         FROM bookings b
         JOIN vehicles v ON b.vehicle_id = v.id
         WHERE b.id = $1`,
        [bookingId]
    );

    if (bookingCheck.rows.length === 0) {
        throw new Error("Booking not found");
    }

    const booking = bookingCheck.rows[0];

    // Validate permissions
    if (userRole === "customer") {
        // Customer can only cancel their own bookings
        if (booking.customer_id !== userId) {
            throw new Error("You can only cancel your own bookings");
        }

        if (status !== "cancelled") {
            throw new Error("Customers can only cancel bookings");
        }

        // Check if booking can be cancelled (before start date only)
        const currentDate = new Date();
        const startDate = new Date(booking.rent_start_date);

        if (currentDate >= startDate) {
            throw new Error("Cannot cancel booking after the start date");
        }

        if (booking.status !== "active") {
            throw new Error("Only active bookings can be cancelled");
        }
    } else if (userRole === "admin") {
        // Admin can mark as returned
        if (status !== "returned") {
            throw new Error("Invalid status for admin update");
        }

        if (booking.status !== "active") {
            throw new Error("Only active bookings can be marked as returned");
        }
    } else {
        throw new Error("Unauthorized");
    }

    // Start transaction
    const client = await pool.connect();
    try {
        await client.query("BEGIN");

        // Update booking status
        const updateResult = await client.query(
            `UPDATE bookings 
             SET status = $1, updated_at = NOW() 
             WHERE id = $2 
             RETURNING *`,
            [status, bookingId]
        );

        // If marking as returned or cancelled, update vehicle availability
        if (status === "returned" || status === "cancelled") {
            await client.query(
                `UPDATE vehicles 
                 SET availability_status = 'available', updated_at = NOW() 
                 WHERE id = $1`,
                [booking.vehicle_id]
            );
        }

        await client.query("COMMIT");

        // Get updated vehicle status for response
        const vehicleResult = await pool.query(
            `SELECT availability_status FROM vehicles WHERE id = $1`,
            [booking.vehicle_id]
        );

        const result = {
            ...updateResult.rows[0],
            vehicle: {
                availability_status: vehicleResult.rows[0].availability_status,
            },
        };

        return result;
    } catch (err) {
        await client.query("ROLLBACK");
        throw err;
    } finally {
        client.release();
    }
};

export const bookingServices = {
    createBooking,
    getAllBookings,
    updateBookingStatus,
};
