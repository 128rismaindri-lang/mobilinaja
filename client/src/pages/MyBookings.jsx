import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { assets } from '../assets/assets'
import Title from '../components/Title'
import { BACKEND_URL, fotoUrl, formatWaktu } from '../utils/api'

// Warna label status
const warnaStatus = {
  menunggu: 'bg-yellow-400/15 text-yellow-700',
  dikonfirmasi: 'bg-green-400/15 text-green-600',
  dibatalkan: 'bg-red-400/15 text-red-600',
  selesai: 'bg-gray-400/15 text-gray-600',
}

// Muat "popup bayar" Midtrans (cukup sekali)
const muatSnap = (clientKey, isProduction) => new Promise((resolve, reject) => {
  if (window.snap) return resolve(window.snap)
  const script = document.createElement('script')
  script.src = isProduction
    ? 'https://app.midtrans.com/snap/snap.js'
    : 'https://app.sandbox.midtrans.com/snap/snap.js'
  script.setAttribute('data-client-key', clientKey)
  script.onload = () => resolve(window.snap)
  script.onerror = reject
  document.body.appendChild(script)
})

const MyBookings = () => {

  const navigate = useNavigate()
  const [bookings, setBookings] = useState([])
  const [memuat, setMemuat] = useState(true)
  const [tab, setTab] = useState('aktif') // aktif | riwayat
  const currency = "Rp "

  // Pesanan masuk "Riwayat" kalau sudah dibatalkan atau tanggal kembalinya sudah lewat
  const hariIni = new Date().toISOString().slice(0, 10)
  const sudahLewat = (b) => new Date(b.returnDate) < new Date()
  const masukRiwayat = (b) => b.status === 'dibatalkan' || sudahLewat(b)
  const labelStatus = (b) => (b.status === 'dikonfirmasi' && sudahLewat(b)) ? 'selesai' : b.status
  const daftar = bookings.filter(b => tab === 'riwayat' ? masukRiwayat(b) : !masukRiwayat(b))

  const headerToken = () => ({ Authorization: `Bearer ${localStorage.getItem("token")}` })

  // Ambil pesanan milik akun yang lagi login
  const fetchMyBookings = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/bookings/saya`, { headers: headerToken() })
      const data = await res.json()
      if (data.success) setBookings(data.bookings)
      else alert(data.message)
    } catch (error) {
      alert("Tidak bisa terhubung ke server")
    }
    setMemuat(false)
  }

  // Batalkan pesanan (cuma yang masih menunggu)
  const batalkan = async (bookingId) => {
    if (!window.confirm("Yakin mau membatalkan pesanan ini?")) return
    try {
      const res = await fetch(`${BACKEND_URL}/api/bookings/${bookingId}/batal`, {
        method: "PATCH",
        headers: headerToken(),
      })
      const data = await res.json()
      if (data.success) {
        alert("Pesanan berhasil dibatalkan")
        setBookings(prev => prev.map(b => b._id === bookingId ? { ...b, status: "dibatalkan" } : b))
      } else {
        alert(data.message)
      }
    } catch (error) {
      alert("Tidak bisa terhubung ke server")
    }
  }

  // Tanya ke server: pesanan ini udah dibayar belum?
  const cekPembayaran = async (bookingId) => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/payments/${bookingId}/cek`, {
        method: "POST",
        headers: headerToken(),
      })
      const data = await res.json()
      alert(data.message)
      if (data.success) {
        setBookings(prev => prev.map(b => b._id === bookingId ? { ...b, paymentStatus: "lunas" } : b))
      }
    } catch (error) {
      alert("Tidak bisa terhubung ke server")
    }
  }

  // Bayar online lewat Midtrans
  const bayarSekarang = async (bookingId) => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/payments/${bookingId}/mulai`, {
        method: "POST",
        headers: headerToken(),
      })
      const data = await res.json()
      if (!data.success) return alert(data.message)

      const snap = await muatSnap(data.clientKey, data.isProduction)
      snap.pay(data.token, {
        onSuccess: () => cekPembayaran(bookingId),
        onPending: () => alert("Pembayaran belum selesai. Kalau sudah bayar, klik Cek Pembayaran"),
        onError: () => alert("Pembayaran gagal, coba lagi"),
      })
    } catch (error) {
      alert("Gagal membuka halaman pembayaran")
    }
  }

  useEffect(() => {
    fetchMyBookings()
  }, [])

  return (
    <div className='px-6 md:px-16 lg:px-24 xl:px-32 2xl:px-48 mt-16 text-sm max-w-7xl'>

      <Title 
        title='Pesanan Saya'
        subTitle='Lihat dan kelola semua pemesanan mobil Anda' 
        align="left"
      />

      {/* Tab Aktif / Riwayat */}
      <div className='flex gap-2 mt-8'>
        {[
          { id: 'aktif', nama: 'Pesanan Aktif' },
          { id: 'riwayat', nama: 'Riwayat Pesanan' },
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-full text-sm cursor-pointer ${tab === t.id ? 'bg-primary text-white' : 'bg-light text-gray-600'}`}
          >
            {t.nama} ({bookings.filter(b => t.id === 'riwayat' ? masukRiwayat(b) : !masukRiwayat(b)).length})
          </button>
        ))}
      </div>

      {memuat && <p className='mt-12 text-gray-400'>Memuat...</p>}

      {!memuat && daftar.length === 0 && (
        <div className='mt-12 flex flex-col items-start gap-4 text-gray-500'>
          <p>{tab === 'aktif' ? 'Kamu belum punya pesanan aktif.' : 'Belum ada riwayat pesanan.'}</p>
          <button
            onClick={() => navigate('/mobil')}
            className='px-6 py-2 bg-primary hover:bg-primary-dull text-white rounded-lg cursor-pointer'
          >
            Cari Mobil
          </button>
        </div>
      )}

      <div>
        {daftar.map((booking, index) => (
          <div key={booking._id} className='grid grid-cols-1 md:grid-cols-4 gap-6 p-6 border border-borderColor rounded-lg mt-5 first:mt-8'>

            {/* Car Image + Info */}
            <div className='md:col-span-1'>
              {booking.car && (
                <div className='rounded-md overflow-hidden mb-3'>
                  <img src={fotoUrl(booking.car.image)} alt="" className='w-full h-auto aspect-video object-cover' />
                </div>
              )}

              <p className='text-lg font-medium mt-2'>
                {booking.car ? `${booking.car.brand} ${booking.car.model}` : "Mobil sudah dihapus"}
              </p>

              {booking.car && (
                <p className='text-gray-500'>
                  {booking.car.year} ● {booking.car.category} ● {booking.car.location}
                </p>
              )}
            </div>

            {/* Booking Info */}
            <div className='md:col-span-2'>
              <div className='flex items-center gap-2'>
                <p className='px-3 py-1.5 bg-light rounded'>Booking #{daftar.length - index}</p>

                <p className={`px-3 py-1 text-xs rounded-full ${warnaStatus[labelStatus(booking)] || ''}`}>
                  {labelStatus(booking)}
                </p>
              </div>

              <div className='flex items-start gap-2 mt-3'>
                <img src={assets.calendar_icon_colored} alt="" className='w-4 h-4 mt-1' />

                <div>
                  <p className='text-gray-500'>Periode Rental</p>
                  <p>
                    {formatWaktu(booking.pickupDate)} – {formatWaktu(booking.returnDate)} ({booking.totalDays} hari)
                  </p>
                </div>
              </div>

              <div className='flex items-start gap-2 mt-3'>
                <span className='w-4 text-center'>💳</span>
                <div>
                  <p className='text-gray-500'>Pembayaran</p>
                  <p className='flex items-center gap-2'>
                    {booking.paymentMethod === 'online' ? 'Online (Midtrans)' : 'Tunai di tempat'}
                    <span className={`px-2 py-0.5 text-xs rounded-full ${booking.paymentStatus === 'lunas' ? 'bg-green-400/15 text-green-600' : 'bg-yellow-400/15 text-yellow-700'}`}>
                      {booking.paymentStatus === 'lunas' ? 'Lunas' : 'Belum bayar'}
                    </span>
                  </p>
                </div>
              </div>

              {booking.car && (
                <div className='flex items-start gap-2 mt-3'>
                  <img src={assets.location_icon_colored} alt="" className='w-4 h-4 mt-1' />

                  <div>
                    <p className='text-gray-500'>Lokasi Penjemputan</p>
                    <p>{booking.car.location}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Price */}
            <div className='md:col-span-1 flex flex-col justify-between items-end gap-6'>
              <div className='text-sm text-gray-500 text-right'>
                <p>Total Harga</p>

                <h1 className='text-2xl font-semibold text-primary'>
                  {currency}{booking.price.toLocaleString('id-ID')}
                </h1>

                <p>
                  Dipesan pada {booking.createdAt?.split('T')[0]}
                </p>
              </div>

              {booking.paymentMethod === 'online' && booking.paymentStatus !== 'lunas' && booking.status !== 'dibatalkan' && (
                <div className='flex flex-col items-end gap-1'>
                  <button
                    onClick={() => bayarSekarang(booking._id)}
                    className='px-5 py-2 bg-primary hover:bg-primary-dull text-white rounded-lg cursor-pointer'
                  >
                    Bayar Sekarang
                  </button>
                  <button
                    onClick={() => cekPembayaran(booking._id)}
                    className='text-xs text-primary underline cursor-pointer'
                  >
                    Sudah bayar? Cek Pembayaran
                  </button>
                </div>
              )}

              {booking.status === 'menunggu' && booking.paymentStatus !== 'lunas' && (
                <button
                  onClick={() => batalkan(booking._id)}
                  className='px-4 py-2 text-xs border border-red-300 text-red-500 hover:bg-red-50 rounded-lg cursor-pointer'
                >
                  Batalkan Pesanan
                </button>
              )}
            </div>

          </div>
        ))}
      </div>

    </div>
  )
}

export default MyBookings