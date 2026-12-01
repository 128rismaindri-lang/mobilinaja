import "dotenv/config";
import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import User from "../models/User.js";
import Car from "../models/Car.js";
import { folderUploads } from "../middleware/upload.js";

// Mindahin data mobil contoh (dummyCarData) dari frontend ke database.
// Cara pakai: node scripts/isiDataMobil.js emailadmin@gmail.com

const emailAdmin = process.argv[2];
if (!emailAdmin) {
  console.log("Cara pakai: node scripts/isiDataMobil.js emailadmin@gmail.com");
  process.exit(1);
}

// 1. Baca file assets.js punya frontend
const folderAssets = path.join(import.meta.dirname, "..", "..", "client", "src", "assets");
const isiAssets = fs.readFileSync(path.join(folderAssets, "assets.js"), "utf8");

// 2. Cari daftar import gambar, contoh: import car_image1 from './car_image1.png'
const gambar = {};
for (const [, nama, file] of isiAssets.matchAll(/import\s+(\w+)\s+from\s+['"](.+?)['"]/g)) {
  gambar[nama] = file;
}

// 3. Ambil bagian dummyCarData
const awal = isiAssets.indexOf("export const dummyCarData");
const mulaiArray = isiAssets.indexOf("[", awal);
const akhirArray = isiAssets.indexOf("\n];", mulaiArray);
if (awal === -1 || akhirArray === -1) {
  console.log("dummyCarData tidak ditemukan di assets.js");
  process.exit(1);
}
const teksArray = isiAssets.slice(mulaiArray, akhirArray + 2);
const namaVariabel = Object.keys(gambar);
const daftarMobil = new Function(...namaVariabel, `return ${teksArray}`)(
  ...namaVariabel.map((n) => gambar[n])
);
console.log(`Ketemu ${daftarMobil.length} mobil di assets.js`);

// 4. Konek database dan cek admin
await mongoose.connect(`${process.env.MONGODB_URI}/mobilinaja`);

const admin = await User.findOne({ email: emailAdmin.toLowerCase(), role: "owner" });
if (!admin) {
  console.log("Akun admin dengan email itu tidak ditemukan.");
  await mongoose.disconnect();
  process.exit(1);
}

const jumlahLama = await Car.countDocuments();
if (jumlahLama > 0) {
  console.log(`Database sudah berisi ${jumlahLama} mobil. Tidak diisi ulang.`);
  await mongoose.disconnect();
  process.exit(0);
}

// 5. Salin foto ke server/uploads dan simpan ke database
let berhasil = 0;
for (const m of daftarMobil) {
  const fileAsal = path.join(folderAssets, String(m.image || ""));
  if (!m.image || !fs.existsSync(fileAsal)) {
    console.log(`Lewati ${m.brand} ${m.model}: fotonya tidak ketemu`);
    continue;
  }
  const namaBaru = `contoh-${path.basename(fileAsal)}`;
  fs.copyFileSync(fileAsal, path.join(folderUploads, namaBaru));

  await Car.create({
    owner: admin._id,
    brand: String(m.brand).trim(),
    model: String(m.model).trim(),
    image: `/uploads/${namaBaru}`,
    year: m.year,
    category: m.category,
    seating_capacity: m.seating_capacity,
    fuel_type: m.fuel_type,
    transmission: m.transmission,
    pricePerDay: m.pricePerDay,
    location: m.location,
    description: m.description,
    isAvailable: m.isAvailable !== false,
  });
  berhasil++;
}

console.log(`Selesai! ${berhasil} mobil masuk ke database.`);
await mongoose.disconnect();