import { v2 as cloudinary } from "cloudinary";

// Pasang kunci Cloudinary dari .env
const atur = () =>
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

// Upload foto ke Cloudinary, hasilnya alamat foto (https://res.cloudinary.com/...)
export const uploadFoto = (isiFile, folder) =>
  new Promise((resolve, reject) => {
    atur();
    cloudinary.uploader
      .upload_stream({ folder: `mobilinaja/${folder}` }, (error, hasil) =>
        error ? reject(error) : resolve(hasil.secure_url)
      )
      .end(isiFile);
  });

// Hapus foto lama dari Cloudinary (kalau fotonya memang dari Cloudinary)
export const hapusFoto = async (url) => {
  if (!url || !url.includes("res.cloudinary.com")) return;
  const cocok = url.match(/\/upload\/(?:v\d+\/)?(.+)\.[a-z0-9]+$/i);
  if (!cocok) return;
  atur();
  await cloudinary.uploader.destroy(cocok[1]).catch(() => {});
};