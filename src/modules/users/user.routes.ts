import express, { Request, Response } from "express";
import { userControllers } from "./user.controller";
import auth from "../../middleware/auth";

const router = express.Router();

// GET /api/v1/users - Get all users (Admin only)
router.get("/", auth("admin"), userControllers.getUser);

// GET /api/v1/users/:userId - Get single user (Admin only for now, can be extended)
router.get("/:userId", auth("admin"), userControllers.getSingleUser);

// PUT /api/v1/users/:userId - Update user (Admin or Own profile)
router.put("/:userId", auth("admin", "customer"), userControllers.updateUser);

// DELETE /api/v1/users/:userId - Delete user (Admin only)
router.delete("/:userId", auth("admin"), userControllers.deleteUser);

export const userRoutes = router;