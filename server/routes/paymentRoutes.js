import express from "express";
import { mulaiBayar, cekBayar, tandaiLunas } from "../controllers/paymentController.js";
import { protect, ownerOnly } from "../middleware/auth.js";

const paymentRouter = express.Router();

paymentRouter.post("/:id/mulai", protect, mulaiBayar);
paymentRouter.post("/:id/cek", protect, cekBayar);
paymentRouter.patch("/:id/lunas", protect, ownerOnly, tandaiLunas);

export default paymentRouter;