import React, { useState, useEffect } from 'react'
import Title from '../components/Title'
import { assets } from '../assets/assets'
import { BACKEND_URL } from '../utils/api'
import CarCard from '../components/CarCard'
import { useSearchParams } from 'react-router-dom'

const priceRanges = [
  { label: 'Semua Harga', min: 0, max: Infinity },
  { label: 'Di bawah Rp 300.000', min: 0, max: 299999 },
  { label: 'Rp 300.000 - Rp 500.000', min: 300000, max: 500000 },
  { label: 'Rp 500.000 - Rp 1.000.000', min: 500000, max: 1000000 },
  { label: 'Di atas Rp 1.000.000', min: 1000001, max: Infinity },
]

const Cars = () => {

  const [searchParams] = useSearchParams()
  const [input, setInput] = useState('')
  const [selectedPrice, setSelectedPrice] = useState(0)
  const [showFilter, setShowFilter] = useState(false)
  const [cars, setCars] = useState([])

  // Ambil mobil dari database
  useEffect(() => {
    fetch(`${BACKEND_URL}/api/cars`)
      .then(res => res.json())
      .then(data => { if (data.success) setCars(data.cars) })
      .catch(() => setCars([]))
  }, [])
  // Baca query dari navbar saat halaman dimuat
  useEffect(() => {
    const query = searchParams.get('search')
    if (query) setInput(query)
  }, [searchParams])

    const filteredCars = cars.filter((car) => {
    const keyword = input.toLowerCase()
    const { min, max } = priceRanges[selectedPrice]

    const matchKeyword = (
      car.brand.toLowerCase().includes(keyword) ||
      car.model.toLowerCase().includes(keyword) ||
      car.category?.toLowerCase().includes(keyword)
    )

    const matchPrice = car.pricePerDay >= min && car.pricePerDay <= max

    return matchKeyword && matchPrice
  })

  return (
    <div>

      <div className='flex flex-col items-center py-10 bg-gray-100 px-4'>
        <Title 
          title='Pilihan Mobil Kami' 
          subTitle='Jelajahi pilihan mobil kami yang siap menemani setiap perjalanan Anda dengan nyaman dan penuh gaya.' 
        />
      </div>

      <div className='flex justify-center px-4'>
        <div className='relative flex items-center bg-white px-4 mt-4 max-w-2xl w-full h-12 rounded-full shadow'>
          
          <img 
            src={assets.search_icon} 
            alt="search" 
            className='w-4 h-4 mr-2' 
          />
          
          <input 
            type="text"
            placeholder='Cari berdasarkan brand, model, atau kategori...'
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className='w-full h-full outline-none text-gray-500 bg-transparent'
          />

          <div className='relative'>
            <img 
              src={assets.filter_icon} 
              alt="filter" 
              className='w-4 h-4 ml-2 cursor-pointer'
              onClick={() => setShowFilter(!showFilter)}
            />

            {showFilter && (
              <div className='absolute right-0 top-8 bg-white rounded-xl shadow-lg border border-gray-100 z-50 w-64 py-2'>
                <p className='text-xs font-semibold text-gray-400 px-4 py-2 uppercase tracking-wide'>
                  Filter Harga
                </p>
                {priceRanges.map((range, index) => (
                  <button
                    key={index}
                    onClick={() => { setSelectedPrice(index); setShowFilter(false) }}
                    className={`w-full text-left px-4 py-2.5 text-sm transition-colors
                      ${selectedPrice === index 
                        ? 'bg-primary/10 text-primary font-medium' 
                        : 'text-gray-600 hover:bg-gray-50'
                      }`}
                  >
                    {range.label}
                  </button>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>

      {selectedPrice !== 0 && (
        <div className='flex justify-center mt-3'>
          <div className='flex items-center gap-2 bg-primary/10 text-primary text-xs px-3 py-1.5 rounded-full'>
            <span>{priceRanges[selectedPrice].label}</span>
            <button 
              onClick={() => setSelectedPrice(0)}
              className='font-bold hover:text-primary-dull'
            >
              ✕
            </button>
          </div>
        </div>
      )}

      <div className='px-6 md:px-16 lg:px-24 xl:px-32 mt-10'>
        
        <p className='text-gray-500 xl:px-20 max-w-7xl mx-auto'>
          Menampilkan {filteredCars.length} Mobil
        </p>

        <div className='grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-8 mt-4 max-w-7xl mx-auto'>
          
          {filteredCars.length > 0 ? (
            filteredCars.map((car, index) => (
              <CarCard key={index} car={car} />
            ))
          ) : (
            <p className='col-span-full text-center text-gray-400 py-10'>
              Mobil tidak ditemukan...
            </p>
          )}

        </div>
      </div>

    </div>
  )
}

export default Cars