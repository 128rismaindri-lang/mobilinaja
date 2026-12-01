import express from "express";
import {
  registerUser, loginUser, getUserData, updateProfile, changePassword,
  getAllUsers, resetPasswordByAdmin,
} from "../controllers/userController.js";
import { protect, ownerOnly } from "../middleware/auth.js";
import upload from "../middleware/upload.js";

const userRouter = express.Router();

// Semua orang
userRouter.post("/register", registerUser);
userRouter.post("/login", loginUser);

// Yang udah login
userRouter.get("/data", protect, getUserData);
userRouter.patch("/profil", protect, upload.single("image"), updateProfile);
userRouter.patch("/password", protect, changePassword);

// Khusus admin
userRouter.get("/admin/semua", protect, ownerOnly, getAllUsers);
userRouter.patch("/admin/:id/password", protect, ownerOnly, resetPasswordByAdmin);

export default userRouter;