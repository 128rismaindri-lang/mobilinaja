import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Satpam: cek token sebelum boleh akses
export const protect = async (req, res, next) => {
  let token = req.headers.authorization;
  if (token && token.startsWith("Bearer ")) token = token.slice(7);

  if (!token) {
    return res.status(401).json({ success: false, message: "Silakan login dulu" });
  }

  try {
    const { id } = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(id).select("-password");
    if (!user) {
      return res.status(401).json({ success: false, message: "Akun tidak ditemukan" });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: "Sesi login tidak valid, silakan login lagi" });
  }
};

// Khusus owner
export const ownerOnly = (req, res, next) => {
  if (req.user.role !== "owner") {
    return res.status(403).json({ success: false, message: "Khusus pemilik mobil" });
  }
  next();
};