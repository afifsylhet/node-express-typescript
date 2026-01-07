import { Router } from "express";
import { vehiclesControllers } from "./vehicles.controller";
import auth from "../../middleware/auth";

const router = Router();

// POST /api/v1/vehicles - Create vehicle (Admin only)
router.post("/", auth("admin"), vehiclesControllers.createVehicle);

// GET /api/v1/vehicles - Get all vehicles (Public)
router.get("/", vehiclesControllers.getVehicles);

// GET /api/v1/vehicles/:vehicleId - Get single vehicle (Public)
router.get("/:vehicleId", vehiclesControllers.getSingleVehicle);

// PUT /api/v1/vehicles/:vehicleId - Update vehicle (Admin only)
router.put("/:vehicleId", auth("admin"), vehiclesControllers.updateVehicle);

// DELETE /api/v1/vehicles/:vehicleId - Delete vehicle (Admin only)
router.delete("/:vehicleId", auth("admin"), vehiclesControllers.deleteVehicle);

export const vehiclesRoutes = router;