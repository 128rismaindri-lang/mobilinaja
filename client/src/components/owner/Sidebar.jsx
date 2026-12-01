import React from 'react'
import { assets, ownerMenuLinks } from '../../assets/assets'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { fotoUrl } from '../../utils/api'

const FOTO_DEFAULT = "https://images.unsplash.com/photo-1633332755192-727a05c4013d?q=80&w=300"

// Ikon orang (abu-abu & biru) buat menu Profil Saya
const ikonProfil = (warna) => `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${warna}" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="10" r="3"/><path d="M6.2 18.4a7 7 0 0 1 11.6 0"/></svg>`
)}`

// Menu tambahan di bawah menu bawaan
const menuTambahan = [
  { name: "Kelola Pengguna", path: "/owner/kelola-pengguna", icon: assets.users_icon, coloredIcon: assets.users_icon },
  { name: "Profil Saya", path: "/owner/profil", icon: ikonProfil("#4b5563"), coloredIcon: ikonProfil("#2563eb") },
]

const Sidebar = ({ user }) => {

    const location = useLocation()
    const semuaMenu = [...ownerMenuLinks, ...menuTambahan]

    return (
        <div className='relative min-h-screen md:flex flex-col items-center pt-8 max-w-13 md:max-w-60 w-full border-r border-borderColor text-sm'>

            <Link to='/owner/profil' title='Ubah profil'>
                <img
                    src={user?.image ? fotoUrl(user.image) : FOTO_DEFAULT}
                    alt="profile"
                    className='h-9 md:h-14 w-9 md:w-14 rounded-full mx-auto object-cover'
                />
            </Link>

            <p className='mt-2 text-base max-md:hidden'>{user?.name}</p>

            <div className='w-full'>
                {semuaMenu.map((link, index) => (
                    <NavLink
                        key={index}
                        to={link.path}
                        className={`relative flex items-center gap-2 w-full py-3 pl-4 first:mt-6 
                        ${link.path === location.pathname
                                ? 'bg-primary/10 text-primary'
                                : 'text-gray-600'}`}
                    >
                        <img
                            src={link.path === location.pathname ? link.coloredIcon : link.icon}
                            alt="icon"
                            className='w-5 h-5'
                        />

                        <span className='max-md:hidden'>{link.name}</span>

                        <div
                            className={`${link.path === location.pathname && 'bg-primary'} 
                            w-1.5 h-8 rounded-l right-0 absolute`}
                        ></div>
                    </NavLink>
                ))}
            </div>

        </div>
    )
}

export default Sidebar