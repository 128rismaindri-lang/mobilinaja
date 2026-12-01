import multer from "multer";

// Foto disimpan sementara di memori, terus langsung dikirim ke Cloudinary.
// Cuma boleh gambar, maksimal 5 MB.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) cb(null, true);
    else cb(new Error("File harus berupa gambar"));
  },
});

export default upload;