import React, { useEffect, useState } from 'react'
import { assets } from '../../assets/assets'
import Title from '../../components/owner/Title'
import { BACKEND_URL } from '../../utils/api'

const Dashboard = () => {

  const [data, setData] = useState({
    totalCars: 0,
    totalBookings: 0,
    pendingBookings: 0,
    completedBookings: 0,
    recentBookings: [],
    monthlyRevenue: 0,
    totalRevenue: 0,
  })

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency', 
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const dashboardCards = [
    { title: "Total Mobil", value: data.totalCars, icon: assets.carIconColored },
    { title: "Total Pemesanan", value: data.totalBookings, icon: assets.listIconColored },
    { title: "Menunggu", value: data.pendingBookings, icon: assets.cautionIconColored },
    { title: "Dikonfirmasi", value: data.completedBookings, icon: assets.listIconColored },
  ]

  // Ambil angka-angka asli dari database
  useEffect(() => {
    fetch(`${BACKEND_URL}/api/bookings/admin/ringkasan`, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    })
      .then(res => res.json())
      .then(hasil => {
        if (hasil.success) setData(hasil.dashboardData)
        else alert(hasil.message)
      })
      .catch(() => alert("Tidak bisa terhubung ke server"))
  }, [])

  return (
    <div className='px-4 pt-10 md:px-10 flex-1'>

      <Title 
        title="Dashboard Admin" 
        subTitle="Pantau kinerja platform secara keseluruhan, mulai dari jumlah mobil, pemesanan, pendapatan, hingga aktivitas terbaru."
      />

      {/* Dashboard Cards */}
      <div className='grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 my-8 max-w-4xl'>
        {dashboardCards.map((card, index) => (
          <div key={index} className='flex gap-2 items-center justify-between p-4 rounded-md border border-borderColor'>
            <div>
              <h1 className='text-xs text-gray-500'>{card.title}</h1>
              <p className='text-lg font-semibold'>{card.value}</p>
            </div>
            <div className='flex items-center justify-center w-10 h-10 rounded-full bg-primary/10'>
              <img src={card.icon} alt="" className='h-4 w-4' />
            </div>
          </div>
        ))}
      </div>

      <div className='flex flex-col sm:flex-row items-start gap-4 mb-8 w-full'>

        {/* Recent Bookings */}
        <div className='p-4 border border-borderColor rounded-md w-full sm:max-w-lg'>
          <h1 className='text-lg font-medium'>Pemesanan Terbaru</h1>
          <p className='text-gray-500 text-sm'>Pemesanan Terbaru dari Pelanggan</p>

          {data.recentBookings.length === 0 && (
            <p className='mt-4 text-sm text-gray-400'>Belum ada pesanan</p>
          )}

          {data.recentBookings.map((booking) => (
            <div key={booking._id} className='mt-4 flex items-center justify-between gap-2'>

              <div className='flex items-center gap-2'>
                <div className='hidden md:flex items-center justify-center w-12 h-12 rounded-full bg-primary/10'>
                  <img src={assets.listIconColored} alt="" className='h-5 w-5' />
                </div>

                <div>
                  <p className='text-sm font-medium'>
                    {booking.car ? `${booking.car.brand} ${booking.car.model}` : "Mobil sudah dihapus"}
                  </p>
                  <p className='text-xs text-gray-500'>
                    {booking.user?.name || "-"} • {booking.createdAt.split('T')[0]}
                  </p>
                </div>
              </div>

              <div className='flex items-center gap-2 font-medium'>
                <p className='text-xs sm:text-sm text-gray-500 whitespace-nowrap'>
                  {formatCurrency(booking.price)}
                </p>

                <p className='px-2 py-0.5 border border-borderColor rounded-full text-xs whitespace-nowrap'>
                  {booking.status}
                </p>
              </div>

            </div>
          ))}
        </div>

        {/* Monthly Revenue */}
        <div className='p-4 mb-6 border border-borderColor rounded-md w-full sm:max-w-xs'>
          <h1 className='text-lg font-medium'>Pendapatan Bulanan</h1>
          <p className='text-gray-500 text-sm'>Total pembayaran lunas bulan ini</p>
          <p className='text-2xl sm:text-3xl mt-6 font-semibold text-primary'>{formatCurrency(data.monthlyRevenue)}</p>
          <p className='text-gray-500 text-sm mt-4'>Total semua waktu: <span className='font-medium text-gray-700'>{formatCurrency(data.totalRevenue || 0)}</span></p>
        </div>

      </div>

    </div>
  )
}

export default Dashboard