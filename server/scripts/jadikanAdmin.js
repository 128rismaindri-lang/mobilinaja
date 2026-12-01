import "dotenv/config";
import mongoose from "mongoose";
import User from "../models/User.js";

const email = process.argv[2];

if (!email) {
  console.log("Cara pakai: node scripts/jadikanAdmin.js emailnya@gmail.com");
  process.exit(1);
}

await mongoose.connect(`${process.env.MONGODB_URI}/mobilinaja`);

const hasil = await User.updateOne({ email: email.toLowerCase() }, { role: "owner" });

if (hasil.matchedCount === 0) {
  console.log("Email tidak ditemukan. Daftar dulu lewat web, baru jalankan perintah ini.");
} else {
  console.log(`Berhasil! ${email} sekarang jadi admin.`);
}

await mongoose.disconnect();