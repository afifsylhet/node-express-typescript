import { pool } from "../../config/db";

const createVehicle = async (payload: Record<string, unknown>) => {
    const {
        vehicle_name,
        type,
        registration_number,
        daily_rent_price,
        availability_status,
    } = payload;

    // Validate required fields
    if (!vehicle_name || !type || !registration_number || !daily_rent_price) {
        throw new Error("Missing required fields: vehicle_name, type, registration_number, and daily_rent_price are required");
    }

    // Validate type
    const validTypes = ["car", "bike", "van", "SUV"];
    if (!validTypes.includes(type as string)) {
        throw new Error("Invalid vehicle type. Must be one of: car, bike, van, SUV");
    }

    // Validate availability_status if provided
    if (availability_status) {
        const validStatuses = ["available", "booked"];
        if (!validStatuses.includes(availability_status as string)) {
            throw new Error("Invalid availability status. Must be either 'available' or 'booked'");
        }
    }

    const result = await pool.query(
        `INSERT INTO vehicles(vehicle_name, type, registration_number, daily_rent_price, availability_status) 
         VALUES($1, $2, $3, $4, $5) 
         RETURNING *`,
        [
            vehicle_name,
            type,
            registration_number,
            daily_rent_price,
            availability_status || "available",
        ]
    );

    return result;
};

const getVehicles = async () => {
    const result = await pool.query(`SELECT * FROM vehicles ORDER BY created_at DESC`);
    return result;
};

const getSingleVehicle = async (id: string) => {
    const result = await pool.query("SELECT * FROM vehicles WHERE id = $1", [id]);
    return result;
};

const updateVehicle = async (payload: Record<string, unknown>, id: string) => {
    const {
        vehicle_name,
        type,
        registration_number,
        daily_rent_price,
        availability_status,
    } = payload;

    // Validate type if provided
    if (type) {
        const validTypes = ["car", "bike", "van", "SUV"];
        if (!validTypes.includes(type as string)) {
            throw new Error("Invalid vehicle type. Must be one of: car, bike, van, SUV");
        }
    }

    // Validate availability_status if provided
    if (availability_status) {
        const validStatuses = ["available", "booked"];
        if (!validStatuses.includes(availability_status as string)) {
            throw new Error("Invalid availability status. Must be either 'available' or 'booked'");
        }
    }

    // Build dynamic update query
    const updates: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (vehicle_name !== undefined) {
        updates.push(`vehicle_name = $${paramCount}`);
        values.push(vehicle_name);
        paramCount++;
    }
    if (type !== undefined) {
        updates.push(`type = $${paramCount}`);
        values.push(type);
        paramCount++;
    }
    if (registration_number !== undefined) {
        updates.push(`registration_number = $${paramCount}`);
        values.push(registration_number);
        paramCount++;
    }
    if (daily_rent_price !== undefined) {
        updates.push(`daily_rent_price = $${paramCount}`);
        values.push(daily_rent_price);
        paramCount++;
    }
    if (availability_status !== undefined) {
        updates.push(`availability_status = $${paramCount}`);
        values.push(availability_status);
        paramCount++;
    }

    // Always update updated_at
    updates.push(`updated_at = NOW()`);

    if (updates.length === 1) {
        throw new Error("No fields to update");
    }

    values.push(id);
    const query = `UPDATE vehicles SET ${updates.join(", ")} WHERE id = $${paramCount} RETURNING *`;

    const result = await pool.query(query, values);
    return result;
};

const deleteVehicle = async (id: string) => {
    // Check if vehicle has any active bookings
    const bookingCheck = await pool.query(
        `SELECT id FROM bookings WHERE vehicle_id = $1 AND status = 'active'`,
        [id]
    );

    if (bookingCheck.rows.length > 0) {
        throw new Error("Cannot delete vehicle with active bookings");
    }

    const result = await pool.query("DELETE FROM vehicles WHERE id=$1 RETURNING *", [
        id,
    ]);
    return result;
};

export const vehicleServices = {
    createVehicle,
    getVehicles,
    getSingleVehicle,
    updateVehicle,
    deleteVehicle,
};