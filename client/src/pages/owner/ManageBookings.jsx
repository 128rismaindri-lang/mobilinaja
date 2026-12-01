import React, { useEffect, useState } from 'react'
import Title from '../../components/owner/Title'
import { BACKEND_URL, fotoUrl, formatWaktu } from '../../utils/api'

const ManageBookings = () => {

  const currency = import.meta.env.VITE_CURRENCY
  const [bookings, setBookings] = useState([])
  const [memuat, setMemuat] = useState(true)

  const headerToken = () => ({ Authorization: `Bearer ${localStorage.getItem("token")}` })

  // Ambil semua pesanan dari database
  const fetchOwnerBookings = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/bookings/admin/semua`, { headers: headerToken() })
      const data = await res.json()
      if (data.success) setBookings(data.bookings)
      else alert(data.message)
    } catch (error) {
      alert("Tidak bisa terhubung ke server")
    }
    setMemuat(false)
  }

  // Ubah status pesanan dan simpan ke database
  const updateStatus = async (bookingId, newStatus) => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/bookings/${bookingId}/status`, {
        method: "PATCH",
        headers: { ...headerToken(), "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      })
      const data = await res.json()
      if (data.success) {
        setBookings(prev => prev.map(b => b._id === bookingId ? data.booking : b))
      } else {
        alert(data.message)
      }
    } catch (error) {
      alert("Tidak bisa terhubung ke server")
    }
  }

  // Tandai lunas (buat yang bayar tunai di tempat)
  const tandaiLunas = async (bookingId) => {
    if (!window.confirm("Pelanggan sudah bayar tunai? Tandai pesanan ini lunas?")) return
    try {
      const res = await fetch(`${BACKEND_URL}/api/payments/${bookingId}/lunas`, {
        method: "PATCH",
        headers: headerToken(),
      })
      const data = await res.json()
      if (data.success) {
        alert(data.message)
        setBookings(prev => prev.map(b => b._id === bookingId ? data.booking : b))
      } else {
        alert(data.message)
      }
    } catch (error) {
      alert("Tidak bisa terhubung ke server")
    }
  }

  useEffect(() => {
    fetchOwnerBookings()
  }, [])

  const tanggal = (teks) => teks ? formatWaktu(teks) : ''

  return (
    <div className='px-4 pt-10 md:px-10 w-full'>

      <Title title="Kelola Pemesanan" subTitle="Lacak semua pemesanan pelanggan, setujui atau batalkan permintaan, serta kelola status booking dengan mudah." />

      <div className='w-full rounded-md overflow-hidden border border-borderColor mt-6'>

        <table className='w-full border-collapse text-left text-sm text-gray-600'>
          <thead className='text-gray-500'>
            <tr>
              <th className="p-3 font-medium">Mobil</th>
              <th className="p-3 font-medium">Pemesan</th>
              <th className="p-3 font-medium max-sm:hidden">Rentang Tanggal</th>
              <th className="p-3 font-medium">Total</th>
              <th className="p-3 font-medium">Pembayaran</th>
              <th className="p-3 font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {memuat && (
              <tr><td colSpan={6} className='p-6 text-center text-gray-400'>Memuat...</td></tr>
            )}
            {!memuat && bookings.length === 0 && (
              <tr><td colSpan={6} className='p-6 text-center text-gray-400'>Belum ada pesanan</td></tr>
            )}
            {bookings.map((booking) => (
              <tr key={booking._id} className='border-t border-borderColor text-gray-500'>

                <td className='p-3'>
                  <div className='flex items-center gap-2'>
                    {booking.car && (
                      <img src={fotoUrl(booking.car.image)} alt="" className='h-10 w-14 rounded-md object-cover shrink-0' />
                    )}
                    <div>
                      <p className='font-medium text-xs sm:text-sm text-gray-700'>
                        {booking.car ? `${booking.car.brand} ${booking.car.model}` : "Mobil sudah dihapus"}
                      </p>
                      {/* Rentang tanggal tampil di bawah nama mobil khusus HP */}
                      <p className='text-xs text-gray-400 sm:hidden whitespace-nowrap'>
                        {tanggal(booking.pickupDate)} - {tanggal(booking.returnDate)}
                      </p>
                    </div>
                  </div>
                </td>

                <td className='p-3'>
                  <p className='text-xs sm:text-sm text-gray-700'>{booking.user?.name || "Akun sudah dihapus"}</p>
                  <p className='text-xs text-gray-400'>{booking.user?.email}</p>
                </td>

                <td className='p-3 max-sm:hidden whitespace-nowrap'>
                  {tanggal(booking.pickupDate)} s/d {tanggal(booking.returnDate)}
                  <p className='text-xs text-gray-400'>{booking.totalDays} hari</p>
                </td>

                <td className='p-3 text-xs sm:text-sm whitespace-nowrap'>
                  {currency}{booking.price.toLocaleString('id-ID')}
                </td>

                <td className='p-3'>
                  <p className='text-xs text-gray-500 whitespace-nowrap'>
                    {booking.paymentMethod === 'online' ? 'Online' : 'Tunai'}
                  </p>
                  {booking.paymentStatus === 'lunas' ? (
                    <span className='px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-500'>Lunas</span>
                  ) : (
                    <span className='px-2 py-0.5 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-600 whitespace-nowrap'>Belum bayar</span>
                  )}
                  {booking.paymentMethod !== 'online' && booking.paymentStatus !== 'lunas' && booking.status !== 'dibatalkan' && (
                    <button
                      onClick={() => tandaiLunas(booking._id)}
                      className='block mt-1 text-xs text-primary underline cursor-pointer whitespace-nowrap'
                    >
                      Tandai Lunas
                    </button>
                  )}
                </td>

                <td className='p-3'>
                  {booking.status === 'menunggu' ? (
                    <select
                      value={booking.status}
                      onChange={(e) => updateStatus(booking._id, e.target.value)}
                      className='px-2 py-1.5 text-xs sm:text-sm text-gray-500 border border-borderColor rounded-md outline-none'
                    >
                      <option value="menunggu">Menunggu</option>
                      <option value="dibatalkan">Dibatalkan</option>
                      <option value="dikonfirmasi">Dikonfirmasi</option>
                    </select>
                  ) : (
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${booking.status === 'dikonfirmasi' ? 'bg-green-100 text-green-500' : 'bg-red-100 text-red-500'}`}>
                      {booking.status}
                    </span>
                  )}
                </td>

              </tr>
            ))}
          </tbody>
        </table>

      </div>

    </div>
  )
}

export default ManageBookings