import { pool } from "../../config/db";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import config from "../../config";

const loginUser = async (email: string, password: string) => {
    if (!email || !password) {
        throw new Error("Email and password are required");
    }

    // Find user by email
    const result = await pool.query(`SELECT * FROM users WHERE email = LOWER($1)`, [
        email,
    ]);

    if (result.rows.length === 0) {
        throw new Error("Invalid email or password");
    }

    const user = result.rows[0];

    // Compare password
    const match = await bcrypt.compare(password, user.password);

    if (!match) {
        throw new Error("Invalid email or password");
    }

    // Generate JWT token with user id, email, and role
    const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        config.jwtSecret as string,
        {
            expiresIn: "7d",
        }
    );

    // Return token and user info (exclude password)
    return {
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            role: user.role,
        },
    };
};

const createUser = async (payload: Record<string, unknown>) => {
    const { name, email, password, phone, role } = payload;

    // Validate required fields
    if (!name || !email || !password || !phone) {
        throw new Error("Missing required fields: name, email, password, and phone are required");
    }

    // Validate password length
    if ((password as string).length < 6) {
        throw new Error("Password must be at least 6 characters long");
    }

    // Validate role if provided
    const userRole = role || "customer";
    const validRoles = ["admin", "customer"];
    if (!validRoles.includes(userRole as string)) {
        throw new Error("Invalid role. Must be either 'admin' or 'customer'");
    }

    // Hash password
    const hashedPass = await bcrypt.hash(password as string, 10);

    // Insert user
    const result = await pool.query(
        `INSERT INTO users(name, email, password, phone, role) 
         VALUES($1, LOWER($2), $3, $4, $5) 
         RETURNING id, name, email, phone, role, created_at, updated_at`,
        [name, email, hashedPass, phone, userRole]
    );

    return result;
};

export const authServices = {
    loginUser,
    createUser,
};