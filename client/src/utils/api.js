// Alamat backend
export const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || `http://${window.location.hostname}:3000`;

// Foto dari database bentuknya "/uploads/..." jadi perlu ditambah alamat backend di depannya
export const fotoUrl = (image) =>
  image && image.startsWith("/uploads") ? `${BACKEND_URL}${image}` : image;

// Ubah waktu dari database jadi tulisan, contoh: "2 Des 2026, 08.00"
export const formatWaktu = (iso) =>
  new Date(iso).toLocaleString('id-ID', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta',
  })