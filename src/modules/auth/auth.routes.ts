import { Router } from "express";
import { authController } from "./auth.controller";

const router = Router();

// POST /api/v1/auth/signup - Register new user (Public)
router.post("/signup", authController.createUser);

// POST /api/v1/auth/signin - Login user (Public)
router.post("/signin", authController.loginUser);

export const authRoutes = router;