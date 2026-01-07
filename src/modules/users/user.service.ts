import { pool } from "../../config/db";
import bcrypt from "bcryptjs";

const getUser = async () => {
    // Exclude password from the response
    const result = await pool.query(
        `SELECT id, name, email, phone, role, created_at, updated_at FROM users ORDER BY created_at DESC`
    );
    return result;
};

const getSingleUser = async (id: string) => {
    // Exclude password from the response
    const result = await pool.query(
        `SELECT id, name, email, phone, role, created_at, updated_at FROM users WHERE id = $1`,
        [id]
    );

    return result;
};

const updateUser = async (payload: Record<string, unknown>, id: string, isAdmin: boolean) => {
    const { name, email, phone, role } = payload;

    // Validate role if provided
    if (role) {
        const validRoles = ["admin", "customer"];
        if (!validRoles.includes(role as string)) {
            throw new Error("Invalid role. Must be either 'admin' or 'customer'");
        }

        // Only admin can update role
        if (!isAdmin) {
            throw new Error("Only admin can update user role");
        }
    }

    // Build dynamic update query
    const updates: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (name !== undefined) {
        updates.push(`name = $${paramCount}`);
        values.push(name);
        paramCount++;
    }
    if (email !== undefined) {
        updates.push(`email = LOWER($${paramCount})`);
        values.push(email);
        paramCount++;
    }
    if (phone !== undefined) {
        updates.push(`phone = $${paramCount}`);
        values.push(phone);
        paramCount++;
    }
    if (role !== undefined && isAdmin) {
        updates.push(`role = $${paramCount}`);
        values.push(role);
        paramCount++;
    }

    // Always update updated_at
    updates.push(`updated_at = NOW()`);

    if (updates.length === 1) {
        throw new Error("No fields to update");
    }

    values.push(id);
    const query = `UPDATE users SET ${updates.join(", ")} WHERE id = $${paramCount} RETURNING id, name, email, phone, role, created_at, updated_at`;

    const result = await pool.query(query, values);
    return result;
};

const deleteUser = async (id: string) => {
    // Check if user has any active bookings
    const bookingCheck = await pool.query(
        `SELECT id FROM bookings WHERE customer_id = $1 AND status = 'active'`,
        [id]
    );

    if (bookingCheck.rows.length > 0) {
        throw new Error("Cannot delete user with active bookings");
    }

    const result = await pool.query(`DELETE FROM users WHERE id = $1`, [id]);

    return result;
};

export const userServices = {
    getUser,
    getSingleUser,
    updateUser,
    deleteUser,
};