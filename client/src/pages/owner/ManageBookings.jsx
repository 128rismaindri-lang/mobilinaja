import React, { useEffect, useState } from 'react'
import { dummyMyBookingsData } from '../../assets/assets'
import Title from '../../components/owner/Title'

const ManageBookings = () => {

  const currency = import.meta.env.VITE_CURRENCY
  const [bookings, setBookings] = useState([])

  const fetchOwnerBookings = async () => {
    setBookings(dummyMyBookingsData)
  }

  const updateStatus = (bookingId, newStatus) => {
    setBookings(prev => prev.map(booking =>
      booking._id === bookingId ? { ...booking, status: newStatus } : booking
    ))
  }

  useEffect(() => {
    fetchOwnerBookings()
  }, [])

  return (
    <div className='px-4 pt-10 md:px-10 w-full'>

      <Title title="Kelola Pemesanan" subTitle="Lacak semua pemesanan pelanggan, setujui atau batalkan permintaan, serta kelola status booking dengan mudah." />

      <div className='w-full rounded-md overflow-hidden border border-borderColor mt-6'>

        <table className='w-full border-collapse text-left text-sm text-gray-600'>
          <thead className='text-gray-500'>
            <tr>
              <th className="p-3 font-medium">Mobil</th>
              <th className="p-3 font-medium max-sm:hidden">Rentang Tanggal</th>
              <th className="p-3 font-medium">Total</th>
              <th className="p-3 font-medium max-sm:hidden">Pembayaran</th>
              <th className="p-3 font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((booking, index) => (
              <tr key={index} className='border-t border-borderColor text-gray-500'>

                <td className='p-3'>
                  <div className='flex items-center gap-2'>
                    <img src={booking.car.image} alt="" className='h-10 w-14 rounded-md object-cover flex-shrink-0' />
                    <div>
                      <p className='font-medium text-xs sm:text-sm text-gray-700'>{booking.car.brand} {booking.car.model}</p>
                      {/* Rentang tanggal tampil di bawah nama mobil khusus HP */}
                      <p className='text-xs text-gray-400 sm:hidden whitespace-nowrap'>
                        {booking.pickupDate.split('T')[0]} - {booking.returnDate.split('T')[0]}
                      </p>
                    </div>
                  </div>
                </td>

                <td className='p-3 max-sm:hidden whitespace-nowrap'>
                  {booking.pickupDate.split('T')[0]} to {booking.returnDate.split('T')[0]}
                </td>

                <td className='p-3 text-xs sm:text-sm whitespace-nowrap'>
                  {currency}{(booking.price * 1000).toLocaleString('id-ID')}
                </td>

                <td className='p-3 max-sm:hidden'>
                  <span className='bg-gray-100 px-3 py-1 rounded-full text-xs'>offline</span>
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