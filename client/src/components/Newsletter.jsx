import React from 'react'

const Newsletter = () => {
  return (
  <div class="flex flex-col items-center justify-center text-center space-y-2 max-md:px-4 my-10 mb-40">
    <h1 class="md:text-4xl text-2xl font-semibold">Jangan Sampai Ketinggalan Promo!</h1>
    <p class="md:text-lg text-gray-500/70 pb-8">
        Dapatkan update terbaru tentang kendaraan terbaru dan penawaran menarik dari Mobilin Aja.
    </p>
    <form class="flex items-center justify-between max-w-2xl w-full md:h-13 h-12">
        <input
            class="border border-gray-300 rounded-md h-full border-r-0 outline-none w-full rounded-r-none px-3 text-gray-500"
            type="text"
            placeholder="Masukkan email Anda"
            required
        />
        <button type="submit" class="md:px-12 px-8 h-full text-white bg-primary hover:bg-primary-dull transition-all cursor-pointer rounded-md rounded-l-none">
            Berlangganan
        </button>
    </form>
  </div>
  )
}

export default Newsletter