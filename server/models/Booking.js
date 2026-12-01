import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    car: { type: mongoose.Schema.Types.ObjectId, ref: "Car", required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    pickupDate: { type: Date, required: true },
    returnDate: { type: Date, required: true },
    totalDays: { type: Number, required: true },
    price: { type: Number, required: true },
    status: {
      type: String,
      enum: ["menunggu", "dikonfirmasi", "dibatalkan"],
      default: "menunggu",
    },
    paymentMethod: { type: String, enum: ["tunai", "online"], default: "tunai" },
    paymentStatus: { type: String, enum: ["belum_bayar", "lunas"], default: "belum_bayar" },
    midtransOrderId: { type: String },
  },
  { timestamps: true }
);

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;