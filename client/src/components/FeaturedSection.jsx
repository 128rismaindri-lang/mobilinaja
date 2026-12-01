  import React, { useEffect, useState } from 'react'
  import Title from './Title'
  import { assets } from '../assets/assets'
  import CarCard from './CarCard'
  import { useNavigate } from 'react-router-dom'
  import { BACKEND_URL } from '../utils/api'

  const FeaturedSection = () => {

    const navigate = useNavigate()
    const [cars, setCars] = useState([])

    // Ambil mobil dari database
    useEffect(() => {
      fetch(`${BACKEND_URL}/api/cars`)
        .then(res => res.json())
        .then(data => { if (data.success) setCars(data.cars) })
        .catch(() => setCars([]))
    }, [])

    return (
      <section className="py-16 md:py-20 lg:py-24 bg-gray-50">

        <div className="max-w-7xl mx-auto px-4 md:px-8 lg:px-12">

          <div className="text-center max-w-2xl mx-auto">
            <Title 
              title="Mobil Pilihan Terbaik"
              subTitle={
                <>
                  Dari mobil perkotaan yang praktis hingga MPV keluarga dan kendaraan premium. <br />
                  Kami siap menemani setiap perjalanan Anda.
                </>
              }
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mt-12">

            {cars.slice(0,6).map((car) => (
              <CarCard key={car._id} car={car} />
            ))}

          </div>

          <div className="flex justify-center mt-12">
            <button 
              onClick={() => {
                navigate('/mobil')
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              className="flex items-center gap-2 px-6 py-3 bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md hover:bg-gray-100 transition"
            >
              Lihat Semua Mobil
              <img src={assets.arrow_icon} alt="arrow" className="w-4" />
            </button>
          </div>

        </div>

      </section>
    )
  }

  export default FeaturedSection