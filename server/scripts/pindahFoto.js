import "dotenv/config";
import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import Car from "../models/Car.js";
import User from "../models/User.js";
import { uploadFoto } from "../configs/cloudinary.js";

// Pindahin foto lama (server/uploads) ke Cloudinary, terus alamatnya di database diganti.
// Cara pakai: node scripts/pindahFoto.js

const folderLama = path.join(import.meta.dirname, "..", "uploads");

await mongoose.connect(`${process.env.MONGODB_URI}/mobilinaja`);

const pindahkan = async (Model, folder) => {
  const daftar = await Model.find({ image: { $regex: "^/uploads/" } });
  let berhasil = 0;
  for (const data of daftar) {
    const file = path.join(folderLama, path.basename(data.image));
    if (!fs.existsSync(file)) {
      console.log(`Lewati: ${data.image} (file tidak ada)`);
      continue;
    }
    data.image = await uploadFoto(fs.readFileSync(file), folder);
    await data.save();
    berhasil++;
    console.log(`OK: ${berhasil}/${daftar.length}`);
  }
  return berhasil;
};

const mobil = await pindahkan(Car, "mobil");
const profil = await pindahkan(User, "profil");
console.log(`Selesai! ${mobil} foto mobil dan ${profil} foto profil dipindah ke Cloudinary.`);

await mongoose.disconnect();