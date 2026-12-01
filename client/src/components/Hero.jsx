import React from 'react'
import { useNavigate } from 'react-router-dom'
import { assets } from '../assets/assets'

const Hero = () => {

    const navigate = useNavigate()

  return (
    <div className='min-h-[500px] md:min-h-[600px] lg:min-h-[650px] py-16 flex flex-col items-center justify-center gap-10 md:gap-14 text-center bg-cover bg-center' style={{
        backgroundImage: `linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url(${assets.maincar})`
    }}>

        <h1 className='text-4xl md:text-6xl font-bold text-white leading-tight max-w-3xl'>Sewa Mobil Terbaik untuk Setiap Perjalanan</h1>

        <p className='text-white text-sm md:text-lg opacity-90 max-w-2xl'>
            Perjalanan berkelas dimulai di sini. Sewa mobil eksklusif di Jabodetabek, Bali, Jogjakarta & Malang.
        </p>

        <button
            onClick={() => { navigate('/mobil'); window.scrollTo(0, 0) }}
            className='px-9 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-full cursor-pointer'
        >
            Lihat Mobil
        </button>

    </div>
  )
}

export default Hero