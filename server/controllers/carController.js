import Car from "../models/Car.js";
import { uploadFoto, hapusFoto } from "../configs/cloudinary.js";

// Cek isi form mobil. Kalau ada yang salah, balikin pesan error-nya.
const cekDataMobil = (data) => {
  const wajib = ["brand", "model", "year", "pricePerDay", "category", "transmission",
    "fuel_type", "seating_capacity", "location", "description"];
  for (const kolom of wajib) {
    if (data[kolom] === undefined || String(data[kolom]).trim() === "") {
      return `Kolom ${kolom} wajib diisi`;
    }
  }
  const tahunSekarang = new Date().getFullYear();
  const tahun = Number(data.year);
  if (!Number.isInteger(tahun) || tahun < 1990 || tahun > tahunSekarang + 1) {
    return `Tahun harus antara 1990 sampai ${tahunSekarang + 1}`;
  }
  if (!(Number(data.pricePerDay) > 0)) return "Harga per hari harus lebih dari 0";
  const kursi = Number(data.seating_capacity);
  if (!Number.isInteger(kursi) || kursi < 1 || kursi > 20) return "Kapasitas kursi harus 1 sampai 20";
  return null;
};

// SEMUA ORANG: daftar mobil yang tersedia. GET /api/cars
export const getCars = async (req, res) => {
  try {
    const cars = await Car.find({ isAvailable: true }).sort({ createdAt: -1 });
    res.json({ success: true, cars });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ success: false, message: "Terjadi kesalahan di server" });
  }
};

// SEMUA ORANG: detail 1 mobil. GET /api/cars/:id
export const getCarById = async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) return res.status(404).json({ success: false, message: "Mobil tidak ditemukan" });
    res.json({ success: true, car });
  } catch (error) {
    res.status(404).json({ success: false, message: "Mobil tidak ditemukan" });
  }
};

// ADMIN: semua mobil (termasuk yang disembunyikan). GET /api/cars/admin/semua
export const getAllCarsAdmin = async (req, res) => {
  try {
    const cars = await Car.find().sort({ createdAt: -1 });
    res.json({ success: true, cars });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ success: false, message: "Terjadi kesalahan di server" });
  }
};

// ADMIN: tambah mobil. POST /api/cars
export const addCar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "Foto mobil wajib diunggah" });
    }
    const pesanError = cekDataMobil(req.body);
    if (pesanError) {
      return res.status(400).json({ success: false, message: pesanError });
    }

    // Upload foto ke Cloudinary
    const image = await uploadFoto(req.file.buffer, "mobil");

    const car = await Car.create({
      owner: req.user._id,
      brand: req.body.brand,
      model: req.body.model,
      image,
      year: Number(req.body.year),
      category: req.body.category,
      seating_capacity: Number(req.body.seating_capacity),
      fuel_type: req.body.fuel_type,
      transmission: req.body.transmission,
      pricePerDay: Number(req.body.pricePerDay),
      location: req.body.location,
      description: req.body.description,
    });

    res.status(201).json({ success: true, message: "Mobil berhasil ditambahkan", car });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ success: false, message: "Terjadi kesalahan di server" });
  }
};

// ADMIN: tampilkan / sembunyikan mobil. PATCH /api/cars/:id/toggle
export const toggleAvailability = async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) return res.status(404).json({ success: false, message: "Mobil tidak ditemukan" });
    car.isAvailable = !car.isAvailable;
    await car.save();
    res.json({
      success: true,
      message: car.isAvailable ? "Mobil ditampilkan lagi" : "Mobil disembunyikan",
      car,
    });
  } catch (error) {
    res.status(404).json({ success: false, message: "Mobil tidak ditemukan" });
  }
};

// ADMIN: hapus mobil. DELETE /api/cars/:id
export const deleteCar = async (req, res) => {
  try {
    const car = await Car.findByIdAndDelete(req.params.id);
    if (!car) return res.status(404).json({ success: false, message: "Mobil tidak ditemukan" });
    await hapusFoto(car.image);
    res.json({ success: true, message: "Mobil berhasil dihapus" });
  } catch (error) {
    res.status(404).json({ success: false, message: "Mobil tidak ditemukan" });
  }
};