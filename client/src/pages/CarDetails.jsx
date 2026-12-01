import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { assets } from '../assets/assets'
import Loader from '../components/Loader'
import useUser from '../hooks/useUser'
import { BACKEND_URL, fotoUrl } from '../utils/api'

const CarDetails = ({ setShowLogin }) => {

  const {id} = useParams()
  const navigate = useNavigate()
  const user = useUser()
  const [car, setCar] = useState(null)
  const [tidakAda, setTidakAda] = useState(false)
  const [pickupDate, setPickupDate] = useState('')
  const [returnDate, setReturnDate] = useState('')
  const [pickupTime, setPickupTime] = useState('08:00')
  const [returnTime, setReturnTime] = useState('08:00')
  const [paymentMethod, setPaymentMethod] = useState('tunai')
  const currency = import.meta.env.VITE_CURRENCY

  const today = new Date().toISOString().split('T')[0]

  // Pilihan jam 07.00 - 21.00 (jam operasional)
  const pilihanJam = Array.from({ length: 15 }, (_, i) => `${String(i + 7).padStart(2, '0')}:00`)

  // Hitung lama sewa per 24 jam (lewat sedikit = tambah 1 hari)
  const waktu = (tgl, jam) => new Date(`${tgl}T${jam}:00+07:00`)
  const selisihJam = pickupDate && returnDate
    ? (waktu(returnDate, returnTime) - waktu(pickupDate, pickupTime)) / (1000 * 60 * 60)
    : 0
  const totalDays = selisihJam > 0 ? Math.ceil(selisihJam / 24) : 0

  const totalPrice = totalDays > 0 ? totalDays * car?.pricePerDay : 0

  // Belum login? Munculin popup login dulu
  const handlePesanClick = (e) => {
    if (!user) {
      e.preventDefault()
      alert("Silakan masuk atau daftar akun dulu sebelum memesan")
      setShowLogin(true)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const res = await fetch(`${BACKEND_URL}/api/bookings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ carId: car._id, pickupDate, returnDate, pickupTime, returnTime, paymentMethod }),
      })
      const data = await res.json()
      if (data.success) {
        alert(paymentMethod === 'online'
          ? "Pesanan berhasil dibuat! Silakan bayar lewat tombol Bayar Sekarang."
          : "Pesanan berhasil dibuat! Tunggu konfirmasi dari admin ya.")
        navigate('/pesanan-saya')
      } else {
        alert(data.message)
      }
    } catch (error) {
      alert("Tidak bisa terhubung ke server")
    }
  }

  // Ambil data mobil dari database
  useEffect(() => {
    fetch(`${BACKEND_URL}/api/cars/${id}`)
      .then(res => res.json())
      .then(data => {
        if (data.success) setCar(data.car)
        else setTidakAda(true)
      })
      .catch(() => setTidakAda(true))
  }, [id])

  if (tidakAda) {
    return <p className='text-center text-gray-500 py-20'>Mobil tidak ditemukan.</p>
  }

  return car ? (
    <div className='px-6 md:px-16 lg:px-24 xl:px-32 mt-16'>

      <button onClick={() => navigate(-1)} className='flex items-center gap-2 mb-6 text-gray-500 cursor-pointer'>
        <img src={assets.arrow_icon} alt="" className='rotate-180 opacity-65' />
        Back to all cars
      </button>

      <div className='grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12'>
        {/* Left: Car Image & Details */}
        <div className='lg:col-span-2'>
          <img src={fotoUrl(car.image)} alt="" className='w-full h-auto md:max-h-100 object-cover rounded-xl mb-6 shadow-md' />
          <div className='space-y-6'>
            <div>
              <h1 className='text-3xl font-bold'>{car.brand} {car.model}</h1>
              <p className='text-gray-500 text-lg'>{car.category} • {car.year}</p>
            </div>
            <hr className='border-borderColor my-6' />

            <div className='grid grid-cols-2 sm:grid-cols-4 gap-4'>
              {[
                { icon: assets.users_icon, text: `${car.seating_capacity} Penumpang` },
                { icon: assets.fuel_icon, text: car.fuel_type },
                { icon: assets.car_icon, text: car.transmission },
                { icon: assets.location_icon, text: car.location },
              ].map(({ icon, text }) => (
                <div key={text} className='flex flex-col items-center bg-light p-4 rounded-lg'>
                  <img src={icon} alt="" className='h-5 mb-2' />
                  {text}
                </div>
              ))}
            </div>

            {/* Descriptions */}
            <div>
              <h1 className='text-xl font-medium mb-3'>Deskripsi</h1>
              <p className='text-gray-500'>{car.description}</p>
            </div>

            {/* Features */}
            <div>
              <h1 className='text-xl font-medium mb-3'>Fitur Unggulan</h1>
              <ul className='grid grid-cols-1 sm:grid-cols-2 gap-2'>
                {["Kamera 360°", "Bluetooth", "GPS", "Kursi dengan Pemanas", "Spion Belakang"].map((item) => (
                  <li key={item} className='flex items-center text-gray-500'>
                    <img src={assets.check_icon} className='h-4 mr-2' alt="" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Right Booking Form */}
        <form onSubmit={handleSubmit} className='shadow-lg h-max sticky top-18 rounded-xl p-6 space-y-6 text-gray-500'>

          <p className='flex items-center justify-between text-2xl text-gray-800 font-semibold'>
            {currency} {car.pricePerDay.toLocaleString('id-ID')}
            <span className='text-base text-gray-400 font-normal'> per hari </span>
          </p>

          <hr className='border-borderColor my-6' />

          <div className='flex flex-col gap-2'>
            <label htmlFor="pickup-date">Tanggal Pengambilan</label>
            <input
              type="date"
              id='pickup-date'
              className='border border-borderColor px-3 py-2 rounded-lg'
              required
              min={today}
              value={pickupDate}
              onChange={(e) => {
                setPickupDate(e.target.value)
                if (returnDate && returnDate < e.target.value) setReturnDate('')
              }}
            />
            <select value={pickupTime} onChange={(e) => setPickupTime(e.target.value)} className='border border-borderColor px-3 py-2 rounded-lg'>
              {pilihanJam.map(jam => <option key={jam} value={jam}>Jam {jam.replace(':', '.')}</option>)}
            </select>
          </div>

          <div className='flex flex-col gap-2'>
            <label htmlFor="return-date">Tanggal Pengembalian</label>
            <input
              type="date"
              id='return-date'
              className='border border-borderColor px-3 py-2 rounded-lg'
              required
              min={pickupDate || today}
              value={returnDate}
              onChange={(e) => setReturnDate(e.target.value)}
            />
            <select value={returnTime} onChange={(e) => setReturnTime(e.target.value)} className='border border-borderColor px-3 py-2 rounded-lg'>
              {pilihanJam.map(jam => <option key={jam} value={jam}>Jam {jam.replace(':', '.')}</option>)}
            </select>
          </div>

          <p className='text-xs text-gray-400 -mt-3'>Jam operasional 07.00 - 21.00. Sewa dihitung per 24 jam.</p>

          {pickupDate && returnDate && selisihJam <= 0 && (
            <p className='text-xs text-red-500 -mt-3'>Waktu pengembalian harus setelah waktu pengambilan.</p>
          )}

          {/* Ringkasan Harga */}
          {totalDays > 0 && (
            <div className='bg-gray-50 rounded-lg p-3 text-sm space-y-1'>
              <div className='flex justify-between'>
                <span>{totalDays} hari × {currency} {car.pricePerDay.toLocaleString('id-ID')}</span>
              </div>
              <div className='flex justify-between font-semibold text-gray-800 pt-1 border-t border-borderColor'>
                <span>Total</span>
                <span>{currency} {totalPrice.toLocaleString('id-ID')}</span>
              </div>
            </div>
          )}

          {/* Pilih cara bayar */}
          <div className='flex flex-col gap-2'>
            <p>Cara Pembayaran</p>
            <label className='flex items-center gap-2 cursor-pointer'>
              <input type="radio" name="cara-bayar" value="tunai" checked={paymentMethod === 'tunai'} onChange={(e) => setPaymentMethod(e.target.value)} />
              Bayar di tempat (tunai)
            </label>
            <label className='flex items-center gap-2 cursor-pointer'>
              <input type="radio" name="cara-bayar" value="online" checked={paymentMethod === 'online'} onChange={(e) => setPaymentMethod(e.target.value)} />
              Bayar online (QRIS, e-wallet, transfer)
            </label>
          </div>

          <button onClick={handlePesanClick} className='w-full bg-primary hover:bg-primary-dull transition-all py-3 font-medium text-white rounded-xl cursor-pointer'>
            Pesan Sekarang
          </button>

          <p className='text-center text-sm'>Reservasi mudah tanpa kartu kredit</p>

          <div className='mt-4 bg-white rounded-2xl p-4 border text-sm'>
            <p>✔ Perlindungan asuransi menyeluruh</p>
            <p className='mt-2'>☎ Bantuan darurat 24 jam</p>
          </div>

        </form>
      </div>

    </div>
  ) : <Loader />
}

export default CarDetails