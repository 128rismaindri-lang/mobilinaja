import express from "express";
import "dotenv/config";
import cors from "cors";
import connectDB from "./configs/db.js";
import userRouter from "./routes/userRoutes.js";
import carRouter from "./routes/carRoutes.js";
import bookingRouter from "./routes/bookingRoutes.js";
import paymentRouter from "./routes/paymentRoutes.js";

// Initialize Express App
const app = express();

// Sambungin ke database
await connectDB();

// Middleware
app.use(cors());
app.use(express.json());


app.get("/", (req, res) => res.send("Server is running"));
app.use("/api/user", userRouter);
app.use("/api/cars", carRouter);
app.use("/api/bookings", bookingRouter);
app.use("/api/payments", paymentRouter);
// Kalau ada error (misal file kegedean / bukan gambar)
app.use((err, req, res, next) => {
  const pesan = err.code === "LIMIT_FILE_SIZE" ? "Ukuran foto maksimal 5 MB" : err.message;
  res.status(400).json({ success: false, message: pesan });
});

// Di laptop: nyalain server biasa. Di Vercel: Vercel yang nyalain sendiri.
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

export default app;