import React from 'react'
import { assets } from '../assets/assets'
import { useNavigate } from 'react-router-dom'
import { fotoUrl } from '../utils/api'
const CarCard = ({ car }) => {

  const currency = import.meta.env.VITE_CURRENCY
  const navigate = useNavigate()

  return (
    <div onClick={()=> {navigate(`/car-details/${car._id}`); scrollTo(0,0)}} className='group bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden hover:-translate-y-1'>

      <div className='relative h-24 md:h-48 overflow-hidden'>
        <img
        src={fotoUrl(car?.image)}
          alt="Car Image"
          className='w-full h-full object-cover transition-transform duration-500 group-hover:scale-105'
        />

        {car?.isAvailable && (
          <p className='absolute top-2 md:top-4 left-2 md:left-4 bg-primary/90 text-white text-[10px] md:text-xs px-2 py-0.5 md:px-2.5 md:py-1 rounded-full'>
            Available
          </p>
        )}

        <div className='absolute bottom-2 md:bottom-4 right-2 md:right-4 bg-black/80 backdrop-blur-sm text-white px-2 py-1 md:px-3 md:py-2 rounded-lg'>
          <span className='text-[10px] md:text-base font-semibold'>
            Rp {new Intl.NumberFormat('id-ID').format(car?.pricePerDay || 0)}
          </span>
          <span className='text-[9px] md:text-sm text-white/80'> / hari</span>
        </div>
      </div>

      <div className='p-2 md:p-5'>

        <h3 className='text-xs md:text-lg font-medium leading-tight'>
          {car?.brand} {car?.model}
        </h3>

        <p className='text-[10px] md:text-sm text-muted-foreground'>
          {car?.category} ● {car?.year}
        </p>

        <div className='mt-2 flex justify-between text-[10px] text-gray-600 md:hidden'>
          <span>{car?.seating_capacity} Seats</span>
          <span>{car?.fuel_type}</span>
        </div>

        <div className='mt-4 hidden md:grid grid-cols-2 gap-y-2 text-gray-600'>

          <div className='flex items-center text-sm text-muted-foreground'>
            <img src={assets.users_icon} alt="" className='h-4 mr-2' />
            <span>{car?.seating_capacity} Seats</span>
          </div>

          <div className='flex items-center text-sm text-muted-foreground'>
            <img src={assets.fuel_icon} alt="" className='h-4 mr-2' />
            <span>{car?.fuel_type}</span>
          </div>

          <div className='flex items-center text-sm text-muted-foreground'>
            <img src={assets.car_icon} alt="" className='h-4 mr-2' />
            <span>{car?.transmission}</span>
          </div>

          <div className='flex items-center text-sm text-muted-foreground'>
            <img src={assets.location_icon} alt="" className='h-4 mr-2' />
            <span className='line-clamp-2'>{car?.location}</span>
          </div>

        </div>

      </div>

    </div>
  )
}

export default CarCard