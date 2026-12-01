import mongoose from "mongoose";
import Booking from "../models/Booking.js";
import Car from "../models/Car.js";

const SATU_HARI = 1000 * 60 * 60 * 24;
const JAM_BUKA = 7;   // 07.00
const JAM_TUTUP = 21; // 21.00

// Gabung tanggal "2026-12-01" + jam "08:00" jadi waktu WIB. Kalau formatnya salah, hasilnya null.
const bacaWaktu = (tanggal, jam) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(tanggal)) || !/^\d{2}:\d{2}$/.test(String(jam))) return null;
  const waktu = new Date(`${tanggal}T${jam}:00+07:00`);
  return isNaN(waktu) ? null : waktu;
};

// Cek jam masih di dalam jam operasional (07.00 - 21.00)
const jamOperasional = (jam) => {
  const [h, m] = String(jam).split(":").map(Number);
  const menit = h * 60 + m;
  return menit >= JAM_BUKA * 60 && menit <= JAM_TUTUP * 60;
};

// PELANGGAN: pesan mobil. POST /api/bookings
export const createBooking = async (req, res) => {
  try {
    if (req.user.role === "owner") {
      return res.status(403).json({ success: false, message: "Admin tidak bisa memesan mobil" });
    }

    const { carId, pickupDate, returnDate, pickupTime, returnTime } = req.body;
    const paymentMethod = req.body.paymentMethod || "tunai";

    // Validasi input
    if (!carId || !pickupDate || !returnDate || !pickupTime || !returnTime) {
      return res.status(400).json({ success: false, message: "Mobil, tanggal, dan jam wajib diisi" });
    }
    if (!["tunai", "online"].includes(paymentMethod)) {
      return res.status(400).json({ success: false, message: "Metode pembayaran tidak valid" });
    }
    const ambil = bacaWaktu(pickupDate, pickupTime);
    const kembali = bacaWaktu(returnDate, returnTime);
    if (!ambil || !kembali) {
      return res.status(400).json({ success: false, message: "Format tanggal atau jam tidak valid" });
    }
    if (!jamOperasional(pickupTime) || !jamOperasional(returnTime)) {
      return res.status(400).json({ success: false, message: "Jam ambil dan kembali harus antara 07.00 - 21.00" });
    }
    if (ambil < new Date()) {
      return res.status(400).json({ success: false, message: "Waktu pengambilan sudah lewat, pilih waktu lain" });
    }
    if (kembali <= ambil) {
      return res.status(400).json({ success: false, message: "Waktu pengembalian harus setelah waktu pengambilan" });
    }

    // Dihitung per 24 jam. Lewat sedikit dari 24 jam = tambah 1 hari
    const totalDays = Math.ceil((kembali - ambil) / SATU_HARI);
    if (totalDays > 30) {
      return res.status(400).json({ success: false, message: "Maksimal sewa 30 hari" });
    }

    if (!mongoose.isValidObjectId(carId)) {
      return res.status(404).json({ success: false, message: "Mobil tidak ditemukan" });
    }
    const car = await Car.findById(carId);
    if (!car || !car.isAvailable) {
      return res.status(404).json({ success: false, message: "Mobil tidak ditemukan atau sedang tidak tersedia" });
    }

    // Cek bentrok: mobil yang sama sudah dipesan di waktu yang beririsan?
    const bentrok = await Booking.findOne({
      car: car._id,
      status: { $ne: "dibatalkan" },
      pickupDate: { $lt: kembali },
      returnDate: { $gt: ambil },
    });
    if (bentrok) {
      return res.status(409).json({ success: false, message: "Mobil sudah dipesan orang lain di waktu itu. Coba waktu lain." });
    }

    // Harga dihitung di server, bukan dari kiriman browser
    const booking = await Booking.create({
      car: car._id,
      user: req.user._id,
      pickupDate: ambil,
      returnDate: kembali,
      totalDays,
      price: totalDays * car.pricePerDay,
      paymentMethod,
    });

    res.status(201).json({ success: true, message: "Pesanan berhasil dibuat", booking });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ success: false, message: "Terjadi kesalahan di server" });
  }
};

// PELANGGAN: lihat pesanan sendiri. GET /api/bookings/saya
export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate("car")
      .sort({ createdAt: -1 });
    res.json({ success: true, bookings });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ success: false, message: "Terjadi kesalahan di server" });
  }
};

// PELANGGAN: batalkan pesanan sendiri (cuma yang masih "menunggu"). PATCH /api/bookings/:id/batal
export const cancelMyBooking = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ success: false, message: "Pesanan tidak ditemukan" });
    }
    const booking = await Booking.findOne({ _id: req.params.id, user: req.user._id });
    if (!booking) {
      return res.status(404).json({ success: false, message: "Pesanan tidak ditemukan" });
    }
    if (booking.status !== "menunggu") {
      return res.status(400).json({ success: false, message: "Hanya pesanan yang masih menunggu yang bisa dibatalkan" });
    }
    booking.status = "dibatalkan";
    await booking.save();
    res.json({ success: true, message: "Pesanan dibatalkan" });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ success: false, message: "Terjadi kesalahan di server" });
  }
};

// ADMIN: semua pesanan + nama pemesan. GET /api/bookings/admin/semua
export const getAllBookingsAdmin = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("car")
      .populate("user", "name email")
      .sort({ createdAt: -1 });
    res.json({ success: true, bookings });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ success: false, message: "Terjadi kesalahan di server" });
  }
};

// ADMIN: ubah status pesanan. PATCH /api/bookings/:id/status
export const changeBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!["menunggu", "dikonfirmasi", "dibatalkan"].includes(status)) {
      return res.status(400).json({ success: false, message: "Status tidak valid" });
    }
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ success: false, message: "Pesanan tidak ditemukan" });
    }
    const booking = await Booking.findByIdAndUpdate(req.params.id, { status }, { returnDocument: "after" })
      .populate("car")
      .populate("user", "name email");
    if (!booking) {
      return res.status(404).json({ success: false, message: "Pesanan tidak ditemukan" });
    }
    res.json({ success: true, message: "Status pesanan diperbarui", booking });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ success: false, message: "Terjadi kesalahan di server" });
  }
};

// ADMIN: angka-angka buat halaman Dashboard. GET /api/bookings/admin/ringkasan
export const getDashboardData = async (req, res) => {
  try {
    const awalBulan = new Date();
    awalBulan.setDate(1);
    awalBulan.setHours(0, 0, 0, 0);

    // Pendapatan = pesanan yang sudah LUNAS dan tidak dibatalkan
    const sudahLunas = { paymentStatus: "lunas", status: { $ne: "dibatalkan" } };
    const jumlahkan = { $group: { _id: null, total: { $sum: "$price" } } };

    const [totalCars, totalBookings, pendingBookings, completedBookings, recentBookings, bulanIni, semua] =
      await Promise.all([
        Car.countDocuments(),
        Booking.countDocuments(),
        Booking.countDocuments({ status: "menunggu" }),
        Booking.countDocuments({ status: "dikonfirmasi" }),
        Booking.find().populate("car").populate("user", "name").sort({ createdAt: -1 }).limit(5),
        Booking.aggregate([{ $match: { ...sudahLunas, createdAt: { $gte: awalBulan } } }, jumlahkan]),
        Booking.aggregate([{ $match: sudahLunas }, jumlahkan]),
      ]);

    res.json({
      success: true,
      dashboardData: {
        totalCars,
        totalBookings,
        pendingBookings,
        completedBookings,
        recentBookings,
        monthlyRevenue: bulanIni[0]?.total || 0,
        totalRevenue: semua[0]?.total || 0,
      },
    });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ success: false, message: "Terjadi kesalahan di server" });
  }
};