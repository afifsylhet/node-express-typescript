import { Request, Response } from "express";
import { vehicleServices } from "./vehicles.service";

const createVehicle = async (req: Request, res: Response) => {
    try {
        const result = await vehicleServices.createVehicle(req.body);
        res.status(201).json({
            success: true,
            message: "Vehicle created successfully",
            data: result.rows[0],
        });
    } catch (err: any) {
        // Handle validation errors
        if (
            err.message.includes("Missing required fields") ||
            err.message.includes("Invalid vehicle type") ||
            err.message.includes("Invalid availability status")
        ) {
            return res.status(400).json({
                success: false,
                message: "Validation error",
                errors: err.message,
            });
        }

        // Handle duplicate registration number
        if (err.code === "23505" && err.constraint === "vehicles_registration_number_key") {
            return res.status(400).json({
                success: false,
                message: "Validation error",
                errors: "Registration number already exists",
            });
        }

        res.status(500).json({
            success: false,
            message: "Failed to create vehicle",
            errors: err.message,
        });
    }
};

const getVehicles = async (req: Request, res: Response) => {
    try {
        const result = await vehicleServices.getVehicles();

        const message =
            result.rows.length === 0
                ? "No vehicles found"
                : "Vehicles retrieved successfully";

        res.status(200).json({
            success: true,
            message,
            data: result.rows,
        });
    } catch (err: any) {
        res.status(500).json({
            success: false,
            message: "Failed to retrieve vehicles",
            errors: err.message,
        });
    }
};

const getSingleVehicle = async (req: Request, res: Response) => {
    try {
        const result = await vehicleServices.getSingleVehicle(req.params.vehicleId!);

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Vehicle not found",
                errors: "Vehicle not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "Vehicle retrieved successfully",
            data: result.rows[0],
        });
    } catch (err: any) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch vehicle",
            errors: err.message,
        });
    }
};

const updateVehicle = async (req: Request, res: Response) => {
    try {
        const result = await vehicleServices.updateVehicle(req.body, req.params.vehicleId!);

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Vehicle not found",
                errors: "Vehicle not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "Vehicle updated successfully",
            data: result.rows[0],
        });
    } catch (err: any) {
        // Handle validation errors
        if (
            err.message.includes("Invalid vehicle type") ||
            err.message.includes("Invalid availability status") ||
            err.message.includes("No fields to update")
        ) {
            return res.status(400).json({
                success: false,
                message: "Validation error",
                errors: err.message,
            });
        }

        // Handle duplicate registration number
        if (err.code === "23505" && err.constraint === "vehicles_registration_number_key") {
            return res.status(400).json({
                success: false,
                message: "Validation error",
                errors: "Registration number already exists",
            });
        }

        res.status(500).json({
            success: false,
            message: "Failed to update vehicle",
            errors: err.message,
        });
    }
};

const deleteVehicle = async (req: Request, res: Response) => {
    try {
        const result = await vehicleServices.deleteVehicle(req.params.vehicleId!);

        if (result.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: "Vehicle not found",
                errors: "Vehicle not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "Vehicle deleted successfully",
        });
    } catch (err: any) {
        // Handle active bookings error
        if (err.message === "Cannot delete vehicle with active bookings") {
            return res.status(400).json({
                success: false,
                message: "Cannot delete vehicle",
                errors: "Cannot delete vehicle with active bookings",
            });
        }

        res.status(500).json({
            success: false,
            message: "Failed to delete vehicle",
            errors: err.message,
        });
    }
};

export const vehiclesControllers = {
    createVehicle,
    getVehicles,
    getSingleVehicle,
    updateVehicle,
    deleteVehicle,
};