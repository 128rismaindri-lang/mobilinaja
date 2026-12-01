import React, { useEffect, useState } from 'react'
import { assets } from '../../assets/assets'
import Title from '../../components/owner/Title'
import { BACKEND_URL, fotoUrl } from '../../utils/api'

const ManageCars = () => {

  const currency = import.meta.env.VITE_CURRENCY
  const [cars, setCars] = useState([])
  const [memuat, setMemuat] = useState(true)

  const headerToken = () => ({ Authorization: `Bearer ${localStorage.getItem("token")}` })

  // Ambil semua mobil dari database
  const fetchOwnerCars = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/cars/admin/semua`, { headers: headerToken() })
      const data = await res.json()
      if (data.success) setCars(data.cars)
      else alert(data.message)
    } catch (error) {
      alert("Tidak bisa terhubung ke server")
    }
    setMemuat(false)
  }

  // Tampilkan / sembunyikan mobil dari halaman pengunjung
  const toggleAvailability = async (carId) => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/cars/${carId}/toggle`, {
        method: "PATCH",
        headers: headerToken(),
      })
      const data = await res.json()
      if (data.success) {
        setCars(prev => prev.map(car => car._id === carId ? data.car : car))
      } else {
        alert(data.message)
      }
    } catch (error) {
      alert("Tidak bisa terhubung ke server")
    }
  }

  // Hapus mobil
  const deleteCar = async (carId) => {
    if (!window.confirm("Yakin mau hapus mobil ini? Data yang dihapus tidak bisa dikembalikan.")) return
    try {
      const res = await fetch(`${BACKEND_URL}/api/cars/${carId}`, {
        method: "DELETE",
        headers: headerToken(),
      })
      const data = await res.json()
      if (data.success) {
        setCars(prev => prev.filter(car => car._id !== carId))
      } else {
        alert(data.message)
      }
    } catch (error) {
      alert("Tidak bisa terhubung ke server")
    }
  }

  useEffect(() => {
    fetchOwnerCars()
  }, [])

  return (
    <div className='px-4 pt-10 md:px-10 w-full'>

      <Title title="Kelola Mobil" subTitle="Lihat semua mobil yang terdaftar, perbarui detailnya, atau hapus dari platform." />

      <p className='text-sm text-gray-500 mt-4'>Total {cars.length} mobil</p>

      <div className='w-full rounded-md overflow-hidden border border-borderColor mt-3'>

        <table className='w-full border-collapse text-left text-sm text-gray-600'>
          <thead className='text-gray-500'>
            <tr>
              <th className="p-3 font-medium">Mobil</th>
              <th className="p-3 font-medium max-sm:hidden">Kategori</th>
              <th className="p-3 font-medium">Harga</th>
              <th className="p-3 font-medium">Status</th>
              <th className="p-3 font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {memuat && (
              <tr><td colSpan={5} className='p-6 text-center text-gray-400'>Memuat...</td></tr>
            )}
            {!memuat && cars.length === 0 && (
              <tr><td colSpan={5} className='p-6 text-center text-gray-400'>Belum ada mobil</td></tr>
            )}
            {cars.map((car) => (
              <tr key={car._id} className='border-t border-borderColor'>

                <td className='p-3 flex items-center gap-2'>
                  <img src={fotoUrl(car.image)} alt="" className="h-12 w-16 rounded-md object-cover shrink-0"/>
                  <div>
                    <p className='font-medium text-xs sm:text-sm'>{car.brand} {car.model}</p>
                    <p className='text-xs text-gray-500'>{car.seating_capacity} kursi ● {car.transmission}</p>
                  </div>
                </td>

                <td className='p-3 max-sm:hidden'>{car.category}</td>

                <td className='p-3 text-xs sm:text-sm whitespace-nowrap'>
                  {currency}{car.pricePerDay.toLocaleString('id-ID')}/hari
                </td>

                <td className='p-3'>
                  <span className={`px-2 py-1 rounded-full text-xs ${car.isAvailable ? 'bg-green-100 text-green-500' : 'bg-red-100 text-red-500'}`}>
                    {car.isAvailable ? "Tersedia" : "Disembunyikan"}
                  </span>
                </td>

                <td className='p-3'>
                  <div className='flex items-center gap-2'>
                    <img
                      src={car.isAvailable ? assets.eye_close_icon : assets.eye_icon}
                      alt=""
                      title={car.isAvailable ? "Sembunyikan" : "Tampilkan"}
                      className='cursor-pointer w-5 h-5'
                      onClick={() => toggleAvailability(car._id)}
                    />
                    <img
                      src={assets.delete_icon}
                      alt=""
                      title="Hapus"
                      className='cursor-pointer w-5 h-5'
                      onClick={() => deleteCar(car._id)}
                    />
                  </div>
                </td>

              </tr>
            ))}
          </tbody>
        </table>

      </div>
      
    </div>
  )
}

export default ManageCars