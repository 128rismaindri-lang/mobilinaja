import React, { useState } from 'react'
import Title from '../../components/owner/Title'
import { assets } from '../../assets/assets'
import { BACKEND_URL } from '../../utils/api'

const AddCar = () => {  

  const currency = import.meta.env.VITE_CURRENCY

  const formKosong = {
    brand: '',
    model: '',
    year: '',
    pricePerDay: '',
    category: '',
    transmission: '',
    fuel_type: '',
    seating_capacity: '',
    location: '',
    description: '',
  }

  const [image, setImage] = useState(null)
  const [car, setCar] = useState(formKosong)
  const [menyimpan, setMenyimpan] = useState(false)

  const onSubmitHandler = async (e) => {
    e.preventDefault()
    if (!image) return alert("Foto mobil wajib diunggah")

    // Bungkus foto + data mobil buat dikirim ke backend
    const formData = new FormData()
    formData.append("image", image)
    Object.entries(car).forEach(([kolom, isi]) => formData.append(kolom, isi))

    setMenyimpan(true)
    try {
      const res = await fetch(`${BACKEND_URL}/api/cars`, {
        method: "POST",
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        body: formData,
      })
      const data = await res.json()
      if (data.success) {
        alert("Mobil berhasil ditambahkan")
        setCar(formKosong)
        setImage(null)
      } else {
        alert(data.message)
      }
    } catch (error) {
      alert("Tidak bisa terhubung ke server")
    }
    setMenyimpan(false)
  }

  return (
    <div className='px-4 py-10 md:px-10 flex-1'>
      <Title title="Tambah Mobil Baru" subTitle="Lengkapi detail mobil untuk mulai disewakan, termasuk harga, jadwal ketersediaan, dan spesifikasi kendaraan." />

      <form onSubmit={onSubmitHandler} className='flex flex-col gap-5 text-gray-500 text-sm mt-6 max-w-xl'>

        {/* Car Image */}
        <div className='flex items-center gap-2 w-full'>
          <label htmlFor="car-image">
            <img src={image ? URL.createObjectURL(image) : assets.upload_icon} alt="" className='h-14 rounded cursor-pointer' />
            <input type="file" id="car-image" accept="image/*" hidden onChange={e => setImage(e.target.files[0])} />
          </label>
          <p className='text-sm text-gray-500'>Unggah foto mobil Anda</p>
        </div>

        {/* Car brand and model */}
        <div className='grid grid-cols-2 gap-4'>
          <div className='flex flex-col w-full'>
            <label>Merk</label>
            <input type="text" placeholder="Contoh: Toyota" required className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none' value={car.brand} onChange={e => setCar({...car, brand: e.target.value})} />
          </div>
          <div className='flex flex-col w-full'>
            <label>Model</label>
            <input type="text" placeholder="Contoh: Innova" required className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none' value={car.model} onChange={e => setCar({...car, model: e.target.value})} />
          </div>
        </div>

        {/* Car year, price, category */}
        <div className='grid grid-cols-2 sm:grid-cols-3 gap-4'>
          <div className='flex flex-col w-full'>
            <label>Tahun</label>
            <input type="number" placeholder="2025" required className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none' value={car.year} onChange={e => setCar({...car, year: e.target.value})} />
          </div>
          <div className='flex flex-col w-full'>
            <label>Harga/Hari ({currency})</label>
            <input type="number" placeholder="300000" required className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none' value={car.pricePerDay} onChange={e => setCar({...car, pricePerDay: e.target.value})} />
          </div>
          <div className='flex flex-col w-full col-span-2 sm:col-span-1'>
            <label>Kategori</label>
            <select required onChange={e => setCar({...car, category: e.target.value})} value={car.category} className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none'>
              <option value="">Pilih Kategori</option>
              <option value="MPV">MPV</option>
              <option value="SUV">SUV</option>
              <option value="Crossover">Crossover</option>
              <option value="Sedan">Sedan</option>
              <option value="Hatchback">Hatchback</option>
              <option value="City Car">City Car</option>
            </select>
          </div>
        </div>

        {/* Car transmission, fuel type, seating capacity */}
        <div className='grid grid-cols-2 sm:grid-cols-3 gap-4'>
          <div className='flex flex-col w-full'>
            <label>Transmisi</label>
            <select required onChange={e => setCar({...car, transmission: e.target.value})} value={car.transmission} className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none'>
              <option value="">Pilih Transmisi</option>
              <option value="Manual">Manual</option>
              <option value="Otomatis">Otomatis</option>
              <option value="CVT">CVT</option>
              <option value="DCT">DCT</option>
            </select>
          </div>
          <div className='flex flex-col w-full'>
            <label>Bahan Bakar</label>
            <select required onChange={e => setCar({...car, fuel_type: e.target.value})} value={car.fuel_type} className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none'>
              <option value="">Pilih BBM</option>
              <option value="Bensin">Bensin</option>
              <option value="Diesel">Diesel</option>
              <option value="Hybrid">Hybrid</option>
              <option value="Listrik">Listrik</option>
            </select>
          </div>
          <div className='flex flex-col w-full col-span-2 sm:col-span-1'>
            <label>Kapasitas Kursi</label>
            <input type="number" placeholder="4" required className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none' value={car.seating_capacity} onChange={e => setCar({...car, seating_capacity: e.target.value})} />
          </div>
        </div>

        {/* Car Location */}
        <div className='flex flex-col w-full'>
          <label>Lokasi</label>
          <select required onChange={e => setCar({...car, location: e.target.value})} value={car.location} className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none'>
            <option value="">Pilih Lokasi</option>
            <option value="Bali">Bali</option>
            <option value="Yogyakarta">Yogyakarta</option>
            <option value="Malang">Malang</option>
            <option value="Jakarta">Jakarta</option>
            <option value="Bogor">Bogor</option>
            <option value="Depok">Depok</option>
            <option value="Tangerang">Tangerang</option>
            <option value="Bekasi">Bekasi</option>
          </select>
        </div>

        {/* Car Description */}
        <div className='flex flex-col w-full'>
          <label>Deskripsi</label>
          <textarea rows={5} placeholder="Contoh: Mobil SUV premium dengan kabin lega dan performa mesin yang kuat." required className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none' value={car.description} onChange={e => setCar({...car, description: e.target.value})}></textarea>
        </div>

        <button disabled={menyimpan} className='flex items-center gap-2 px-4 py-2.5 mt-4 bg-primary text-white rounded-md font-medium w-max cursor-pointer disabled:opacity-60'>
          <img src={assets.tick_icon} alt="" />
          {menyimpan ? "Menyimpan..." : "Tambahkan Mobil Anda"}
        </button>

      </form>
    </div>
  )
}

export default AddCar