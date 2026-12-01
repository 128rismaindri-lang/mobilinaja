import React from 'react'
import { assets } from '../../assets/assets'
import { Link, useNavigate } from 'react-router-dom';

const NavbarOwner = ({ user }) => {
    const navigate = useNavigate()

    const handleLogout = () => {
        localStorage.removeItem("token")
        window.dispatchEvent(new Event("auth-change"))
        navigate("/")
    }

  return (
    <div className='flex items-center justify-between px-6 md:px-10 py-4 text-gray-500 border-b border-borderColor relative transition-all'>
        <Link to='/'>
        <img src={assets.logopreview} alt="" className="h-10 object-contain scale-400 origin-left" />
        </Link>
        <div className='flex items-center gap-4 sm:gap-8'>
            {/* Menu buat balik ke halaman pengunjung */}
            <Link to='/' className='text-gray-600 hover:text-primary transition-colors'>Beranda</Link>
            <Link to='/mobil' className='text-gray-600 hover:text-primary transition-colors'>Mobil</Link>

            <Link to='/owner/profil' className='max-md:hidden hover:text-primary'>Selamat datang, {user?.name || "Admin"}</Link>
            <button
                onClick={handleLogout}
                className='cursor-pointer px-5 py-1.5 bg-primary hover:bg-primary-dull transition-all text-white rounded-lg'
            >
                Keluar
            </button>
        </div>
    </div>
  )
}

export default NavbarOwner