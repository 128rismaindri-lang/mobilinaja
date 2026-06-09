import React, { useState } from 'react'
import { assets, cityList } from '../assets/assets'

const Hero = () => {

    const [pickupLocation, setPickupLocation] = useState('')

  return (
    <div className='min-h-[500px] md:min-h-[600px] lg:min-h-[650px] py-16 flex flex-col items-center justify-center gap-10 md:gap-14 text-center bg-cover bg-center' style={{
        backgroundImage: `linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url(${assets.maincar})`
    }}>

        <h1 className='text-4xl md:text-6xl font-bold text-white leading-tight max-w-3xl'>Sewa Mobil Terbaik untuk Setiap Perjalanan</h1>

        <p className='text-white text-sm md:text-lg opacity-90 max-w-2xl'>
            Perjalanan berkelas dimulai di sini. Sewa mobil eksklusif di Jabodetabek, Bali, Jogjakarta & Malang.
        </p>

     <form className='flex flex-col md:flex-row items-start md:items-center justify-between p-6 rounded-lg md:rounded-full w-full max-w-80 md:max-w-200 bg-white shadow-[0px_8px_20px_rgba(0,0,0,0.1)]'>

        <div className='flex flex-col md:flex-row items-start md:items-center gap-10 min:md:ml-8'>
            <div className='flex flex-col items-start gap-2'>
                <select required value={pickupLocation} onChange={(e)=>setPickupLocation(e.target.value)}>
                    <option value="">Lokasi Penjemputan</option>
                    {cityList.map((city)=> <option key={city} value={city}>{city}</option>)}
                    </select>
                    <p className='px-1 text-sm text-gray-500'>{pickupLocation ? pickupLocation : 'Silahkan pilih lokasi'}</p>
            </div>
            <div className='flex flex-col items-start gap-2'>
                <label htmlFor='pickup-date'>Tanggal penjemputan</label>
                <input type="date" id="pickup-date" min={new Date().toISOString().split('T')[0]} className='text-sm text-gray-500' required />
            </div>
            <div className='flex flex-col items-start gap-2'>
                <label htmlFor='return-date'>Tanggal pengembalian</label>
                <input type="date" id="return-date" className='text-sm text-gray-500' required />
            </div>

        </div>
            <button className='flex items-center justify-center gap-1 px-9 py-3 max-sm:mt-4 bg-orange-500 hover:bg-orange-600 text-white rounded-full cursor-pointer'>
                <img src={assets.search_icon} alt="search" className='brightness-300' />
                Cari...
            </button>
     </form>

    </div>
  )
}

export default Hero