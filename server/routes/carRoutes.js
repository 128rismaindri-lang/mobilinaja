import express from "express";
import {
  getCars, getCarById, getAllCarsAdmin, addCar, toggleAvailability, deleteCar,
} from "../controllers/carController.js";
import { protect, ownerOnly } from "../middleware/auth.js";
import upload from "../middleware/upload.js";

const carRouter = express.Router();

// Khusus admin (taruh paling atas biar nggak ketuker sama /:id)
carRouter.get("/admin/semua", protect, ownerOnly, getAllCarsAdmin);
carRouter.post("/", protect, ownerOnly, upload.single("image"), addCar);
carRouter.patch("/:id/toggle", protect, ownerOnly, toggleAvailability);
carRouter.delete("/:id", protect, ownerOnly, deleteCar);

// Bisa diakses semua orang
carRouter.get("/", getCars);
carRouter.get("/:id", getCarById);

export default carRouter;