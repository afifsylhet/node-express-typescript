import { Request, Response } from "express";
import { authServices } from "./auth.service";

const loginUser = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        const result = await authServices.loginUser(email, password);

        res.status(200).json({
            success: true,
            message: "Login successful",
            data: result,
        });
    } catch (err: any) {
        // Handle authentication errors
        if (
            err.message === "Invalid email or password" ||
            err.message === "Email and password are required"
        ) {
            return res.status(401).json({
                success: false,
                message: "Authentication failed",
                errors: err.message,
            });
        }

        res.status(500).json({
            success: false,
            message: "Login failed",
            errors: err.message,
        });
    }
};

const createUser = async (req: Request, res: Response) => {
    try {
        const result = await authServices.createUser(req.body);

        res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: result.rows[0],
        });
    } catch (err: any) {
        // Handle validation errors
        if (
            err.message.includes("Missing required fields") ||
            err.message.includes("Password must be at least") ||
            err.message.includes("Invalid role")
        ) {
            return res.status(400).json({
                success: false,
                message: "Validation error",
                errors: err.message,
            });
        }

        // Handle duplicate email
        if (err.code === "23505" && err.constraint === "users_email_key") {
            return res.status(400).json({
                success: false,
                message: "Validation error",
                errors: "Email already exists",
            });
        }

        // Handle password constraint violation
        if (err.code === "23514" && err.constraint === "users_password_check") {
            return res.status(400).json({
                success: false,
                message: "Validation error",
                errors: "Password must be at least 6 characters long",
            });
        }

        res.status(500).json({
            success: false,
            message: "Registration failed",
            errors: err.message,
        });
    }
};

export const authController = {
    loginUser,
    createUser,
};