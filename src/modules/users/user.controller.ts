import { Request, Response } from "express";
import { userServices } from "./user.service";

const getUser = async (req: Request, res: Response) => {
    try {
        const result = await userServices.getUser();

        res.status(200).json({
            success: true,
            message: "Users retrieved successfully",
            data: result.rows,
        });
    } catch (err: any) {
        res.status(500).json({
            success: false,
            message: "Failed to retrieve users",
            errors: err.message,
        });
    }
};

const getSingleUser = async (req: Request, res: Response) => {
    try {
        const result = await userServices.getSingleUser(req.params.userId as string);

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found",
                errors: "User not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "User fetched successfully",
            data: result.rows[0],
        });
    } catch (err: any) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch user",
            errors: err.message,
        });
    }
};

const updateUser = async (req: Request, res: Response) => {
    try {
        const userId = req.params.userId!;
        const currentUserId = req.user?.id;
        const currentUserRole = req.user?.role;

        if (!currentUserId || !currentUserRole) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized",
                errors: "User authentication required",
            });
        }

        const isAdmin = currentUserRole === "admin";
        const isOwnProfile = currentUserId === parseInt(userId);

        // Check if user can update this profile
        if (!isAdmin && !isOwnProfile) {
            return res.status(403).json({
                success: false,
                message: "Forbidden",
                errors: "You can only update your own profile",
            });
        }

        const result = await userServices.updateUser(req.body, userId, isAdmin);

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found",
                errors: "User not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "User updated successfully",
            data: result.rows[0],
        });
    } catch (err: any) {
        // Handle validation errors
        if (
            err.message.includes("Invalid role") ||
            err.message.includes("Only admin can update user role") ||
            err.message.includes("No fields to update")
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

        res.status(500).json({
            success: false,
            message: "Failed to update user",
            errors: err.message,
        });
    }
};

const deleteUser = async (req: Request, res: Response) => {
    try {
        const result = await userServices.deleteUser(req.params.userId!);

        if (result.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found",
                errors: "User not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "User deleted successfully",
        });
    } catch (err: any) {
        // Handle active bookings error
        if (err.message === "Cannot delete user with active bookings") {
            return res.status(400).json({
                success: false,
                message: "Cannot delete user",
                errors: "Cannot delete user with active bookings",
            });
        }

        res.status(500).json({
            success: false,
            message: "Failed to delete user",
            errors: err.message,
        });
    }
};

export const userControllers = {
    getUser,
    getSingleUser,
    updateUser,
    deleteUser,
};