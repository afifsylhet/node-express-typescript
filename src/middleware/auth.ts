import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import config from "../config";

// Higher-order function for role-based authentication
// Usage: auth("admin", "customer") - allows both roles
const auth = (...roles: string[]) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            // Get authorization header
            const authHeader = req.headers.authorization;

            // Check if authorization header exists
            if (!authHeader) {
                return res.status(401).json({
                    success: false,
                    message: "Unauthorized",
                    errors: "Missing or invalid authentication token",
                });
            }

            // Extract token from "Bearer <token>" format
            const token = authHeader.startsWith("Bearer ")
                ? authHeader.slice(7)
                : authHeader;

            // Verify JWT token
            const decoded = jwt.verify(
                token,
                config.jwtSecret as string
            ) as JwtPayload;

            // Attach user info to request
            req.user = decoded;

            // Check if user has required role
            if (roles.length && !roles.includes(decoded.role as string)) {
                return res.status(403).json({
                    success: false,
                    message: "Forbidden",
                    errors: "You do not have permission to access this resource",
                });
            }

            next();
        } catch (err: any) {
            // Handle JWT errors
            if (err.name === "JsonWebTokenError") {
                return res.status(401).json({
                    success: false,
                    message: "Unauthorized",
                    errors: "Invalid authentication token",
                });
            }

            if (err.name === "TokenExpiredError") {
                return res.status(401).json({
                    success: false,
                    message: "Unauthorized",
                    errors: "Authentication token has expired",
                });
            }

            // Generic error
            res.status(500).json({
                success: false,
                message: "Authentication error",
                errors: err.message,
            });
        }
    };
};

export default auth;