import midtransClient from "midtrans-client";
import mongoose from "mongoose";
import Booking from "../models/Booking.js";

const isProduction = process.env.MIDTRANS_IS_PRODUCTION === "true";

const pengaturanMidtrans = () => ({
  isProduction,
  serverKey: process.env.MIDTRANS_SERVER_KEY,
  clientKey: process.env.MIDTRANS_CLIENT_KEY,
});

// Cari pesanan milik akun yang lagi login
const cariPesananSaya = async (req) => {
  if (!mongoose.isValidObjectId(req.params.id)) return null;
  return Booking.findOne({ _id: req.params.id, user: req.user._id });
};

// PELANGGAN: mulai bayar online, minta "token" ke Midtrans. POST /api/payments/:id/mulai
export const mulaiBayar = async (req, res) => {
  try {
    if (!process.env.MIDTRANS_SERVER_KEY || !process.env.MIDTRANS_CLIENT_KEY) {
      return res.status(500).json({ success: false, message: "Kunci Midtrans belum diisi di file .env" });
    }
    const booking = await cariPesananSaya(req);
    if (!booking) return res.status(404).json({ success: false, message: "Pesanan tidak ditemukan" });
    if (booking.paymentMethod !== "online") {
      return res.status(400).json({ success: false, message: "Pesanan ini dibayar tunai di tempat" });
    }
    if (booking.status === "dibatalkan") {
      return res.status(400).json({ success: false, message: "Pesanan sudah dibatalkan" });
    }
    if (booking.paymentStatus === "lunas") {
      return res.status(400).json({ success: false, message: "Pesanan ini sudah lunas" });
    }

    const orderId = `MOBILINAJA-${booking._id}-${Date.now()}`;
    const snap = new midtransClient.Snap(pengaturanMidtrans());
    const transaksi = await snap.createTransaction({
      transaction_details: { order_id: orderId, gross_amount: booking.price },
      customer_details: { first_name: req.user.name, email: req.user.email },
    });

    booking.midtransOrderId = orderId;
    await booking.save();

    res.json({
      success: true,
      token: transaksi.token,
      clientKey: process.env.MIDTRANS_CLIENT_KEY,
      isProduction,
    });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ success: false, message: "Gagal menghubungi Midtrans. Cek kunci Midtrans di .env" });
  }
};

// PELANGGAN: cek ke Midtrans apakah sudah dibayar. POST /api/payments/:id/cek
export const cekBayar = async (req, res) => {
  try {
    const booking = await cariPesananSaya(req);
    if (!booking) return res.status(404).json({ success: false, message: "Pesanan tidak ditemukan" });
    if (booking.paymentStatus === "lunas") {
      return res.json({ success: true, message: "Pembayaran berhasil, pesanan sudah lunas" });
    }
    if (!booking.midtransOrderId) {
      return res.status(400).json({ success: false, message: "Pembayaran belum dimulai" });
    }

    // Tanya langsung ke Midtrans (bukan percaya kiriman browser)
    const core = new midtransClient.CoreApi(pengaturanMidtrans());
    const status = await core.transaction.status(booking.midtransOrderId);
    const sudahBayar =
      ["settlement", "capture"].includes(status.transaction_status) &&
      (status.fraud_status || "accept") === "accept";

    if (sudahBayar) {
      booking.paymentStatus = "lunas";
      await booking.save();
      return res.json({ success: true, message: "Pembayaran berhasil, pesanan sudah lunas" });
    }
    res.json({ success: false, message: `Pembayaran belum selesai (status: ${status.transaction_status})` });
  } catch (error) {
    // Midtrans balas "tidak ditemukan" kalau user nutup popup sebelum milih cara bayar
    res.json({ success: false, message: "Pembayaran belum dilakukan" });
  }
};

// ADMIN: tandai lunas buat yang bayar tunai di tempat. PATCH /api/payments/:id/lunas
export const tandaiLunas = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ success: false, message: "Pesanan tidak ditemukan" });
    }
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: "Pesanan tidak ditemukan" });
    if (booking.status === "dibatalkan") {
      return res.status(400).json({ success: false, message: "Pesanan sudah dibatalkan" });
    }
    booking.paymentStatus = "lunas";
    await booking.save();
    await booking.populate("car");
    await booking.populate("user", "name email");
    res.json({ success: true, message: "Pembayaran berhasil ditandai lunas", booking });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ success: false, message: "Terjadi kesalahan di server" });
  }
};