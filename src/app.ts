import express, { Request, Response } from "express";
import config from "./config";
import initDB from "./config/db";
import { userRoutes } from "./modules/users/user.routes";
import { authRoutes } from "./modules/auth/auth.routes";
import { vehiclesRoutes } from "./modules/vehicles/vehicles.routes";
import bookingRoutes from "./modules/bookings/bookings.routes";

const app = express();
// parser
app.use(express.json());
// app.use(express.urlencoded({ extended: true }))

// initializing DB
initDB();

// "/" -> localhost:5000/
app.get("/", (req: Request, res: Response) => {
    res.send("Hello Next Level Developers!");
});

//users CRUD
app.use("/api/v1/users", userRoutes);

//vehicles CRUD
app.use("/api/v1/vehicles", vehiclesRoutes
);

//bookings CRUD
app.use("/api/v1/bookings", bookingRoutes);

//auth routes
app.use("/api/v1/auth", authRoutes);

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found",
        path: req.path,
    });
});

export default app;