import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../models/User.js";
import { uploadFoto, hapusFoto } from "../configs/cloudinary.js";

// Bikin token login, berlaku 7 hari
const buatToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });

const formatEmailValid = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// DAFTAR: POST /api/user/register
export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validasi input
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: "Nama, email, dan password wajib diisi" });
    }
    if (!formatEmailValid(email)) {
      return res.status(400).json({ success: false, message: "Format email tidak valid" });
    }
    if (password.length < 8) {
      return res.status(400).json({ success: false, message: "Password minimal 8 karakter" });
    }

    const sudahAda = await User.findOne({ email: email.toLowerCase() });
    if (sudahAda) {
      return res.status(409).json({ success: false, message: "Email sudah terdaftar" });
    }

    const passwordAcak = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: passwordAcak });

    res.status(201).json({ success: true, token: buatToken(user._id.toString()) });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ success: false, message: "Terjadi kesalahan di server" });
  }
};

// MASUK: POST /api/user/login
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email dan password wajib diisi" });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    const passwordCocok = user && (await bcrypt.compare(password, user.password));
    if (!passwordCocok) {
      return res.status(401).json({ success: false, message: "Email atau password salah" });
    }

    res.json({ success: true, token: buatToken(user._id.toString()) });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ success: false, message: "Terjadi kesalahan di server" });
  }
};

// DATA USER YANG LAGI LOGIN: GET /api/user/data
export const getUserData = async (req, res) => {
  res.json({ success: true, user: req.user });
};

// UBAH PROFIL (nama + foto): PATCH /api/user/profil
export const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const namaBaru = req.body.name?.trim();

    if (req.body.name !== undefined) {
      if (!namaBaru) {
        return res.status(400).json({ success: false, message: "Nama tidak boleh kosong" });
      }
      if (namaBaru.length > 50) {
        return res.status(400).json({ success: false, message: "Nama maksimal 50 karakter" });
      }
      user.name = namaBaru;
    }

    if (req.file) {
      const fotoBaru = await uploadFoto(req.file.buffer, "profil");
      await hapusFoto(user.image);
      user.image = fotoBaru;
    }

    await user.save();
    const { password, ...dataUser } = user.toObject();
    res.json({ success: true, message: "Profil berhasil diperbarui", user: dataUser });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ success: false, message: "Terjadi kesalahan di server" });
  }
};

// GANTI PASSWORD: PATCH /api/user/password
export const changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    if (!oldPassword || !newPassword) {
      return res.status(400).json({ success: false, message: "Password lama dan baru wajib diisi" });
    }
    if (newPassword.length < 8) {
      return res.status(400).json({ success: false, message: "Password baru minimal 8 karakter" });
    }

    const user = await User.findById(req.user._id);
    const cocok = await bcrypt.compare(oldPassword, user.password);
    if (!cocok) {
      return res.status(400).json({ success: false, message: "Password lama salah" });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
    res.json({ success: true, message: "Password berhasil diganti" });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ success: false, message: "Terjadi kesalahan di server" });
  }
};

// ADMIN: daftar semua pengguna. GET /api/user/admin/semua
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ success: false, message: "Terjadi kesalahan di server" });
  }
};

// ADMIN: reset password pengguna yang lupa (tanpa password lama). PATCH /api/user/admin/:id/password
export const resetPasswordByAdmin = async (req, res) => {
  try {
    const { newPassword } = req.body;
    if (!newPassword || newPassword.length < 8) {
      return res.status(400).json({ success: false, message: "Password baru minimal 8 karakter" });
    }
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ success: false, message: "Pengguna tidak ditemukan" });
    }
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "Pengguna tidak ditemukan" });
    }
    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
    res.json({ success: true, message: `Password ${user.name} berhasil direset` });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ success: false, message: "Terjadi kesalahan di server" });
  }
};