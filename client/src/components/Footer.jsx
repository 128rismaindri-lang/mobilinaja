import React from 'react'
import { assets } from '../assets/assets'

const Footer = () => {
  return (
    <div className='px-6 md:px-16 lg:px-24 xl:px-32 mt-20 text-sm text-gray-500'>

      {/* ================= TOP ================= */}
      <div className='grid grid-cols-2 lg:grid-cols-4 gap-8 pb-8 border-b'>

        {/* LOGO */}
        <div className='col-span-2 lg:col-span-1'>
          <img src={assets.logopreview} alt="logo" className='w-40' />
          
          <p className='mt-3 leading-relaxed'>
            Temukan pengalaman berkendara terbaik bersama MobilinAja, dengan beragam pilihan mobil dari harian hingga mewah.
          </p>

          <div className='flex items-center gap-3 mt-5'>
            <img src={assets.facebook_logo} className='w-5 h-5 cursor-pointer' />
            <img src={assets.instagram_logo} className='w-5 h-5 cursor-pointer' />
            <img src={assets.twitter_logo} className='w-5 h-5 cursor-pointer' />
            <img src={assets.gmail_logo} className='w-5 h-5 cursor-pointer' />
          </div>
        </div>

        {/* JELAJAHI */}
        <div>
          <h2 className='text-base font-medium text-gray-800 uppercase'>
            Jelajahi
          </h2>

          <ul className='mt-3 flex flex-col gap-2'>
            <li>Beranda</li>
            <li>Cari Mobil</li>
            <li>Sewakan Mobil</li>
            <li>Tentang Kami</li>
          </ul>
        </div>

        {/* INFORMASI */}
        <div>
          <h2 className='text-base font-medium text-gray-800 uppercase'>
            Informasi
          </h2>

          <ul className='mt-3 flex flex-col gap-2'>
            <li>Pusat Bantuan</li>
            <li>Syarat & Ketentuan</li>
            <li>Kebijakan Privasi</li>
            <li>Asuransi</li>
          </ul>
        </div>

        {/* KONTAK */}
        <div className='col-span-2 lg:col-span-1'>
          <h2 className='text-base font-medium text-gray-800 uppercase'>
            Kontak
          </h2>

          <ul className='mt-3 flex flex-col gap-2 leading-relaxed'>
            <li>PT. Mobilin Aja Indonesia</li>
            <li>
              Jl. Jenderal Sudirman No. 45 <br />
              Jakarta Selatan, Indonesia
            </li>
            <li>+62 8218 8767 355</li>
            <li>mobilinaja@gmail.com</li>
          </ul>
        </div>

      </div>

      {/* ================= BOTTOM ================= */}
      <div className='flex flex-col md:flex-row gap-4 items-center justify-between py-5 text-center md:text-left'>

        <p>
          © {new Date().getFullYear()} PT. Mobilin Aja Indonesia
        </p>

        <ul className='flex flex-wrap justify-center md:justify-end gap-3 text-xs md:text-sm'>
          <li>Kebijakan Privasi</li>
          <li>|</li>
          <li>Syarat & Ketentuan</li>
          <li>|</li>
          <li>Kebijakan Cookie</li>
        </ul>

      </div>

    </div>
  )
}

export default Footer