import React, { useEffect, useState } from 'react'
import NavbarOwner from '../../components/owner/NavbarOwner'
import Sidebar from '../../components/owner/Sidebar'
import { Navigate, Outlet } from 'react-router-dom'

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || `http://${window.location.hostname}:3000`;

const Layout = () => {
  const [user, setUser] = useState(null)
  const [cekSelesai, setCekSelesai] = useState(false)

  // Cek: udah login belum, dan apakah dia admin
  useEffect(() => {
    const cekLogin = async () => {
      const token = localStorage.getItem("token")
      if (token) {
        try {
          const res = await fetch(`${BACKEND_URL}/api/user/data`, {
            headers: { Authorization: `Bearer ${token}` },
          })
          const data = await res.json()
          if (data.success) setUser(data.user)
        } catch (error) {
          setUser(null)
        }
      }
      setCekSelesai(true)
    }
    cekLogin()
    // Kalau profil diubah, data di navbar & sidebar ikut diperbarui
    window.addEventListener("auth-change", cekLogin)
    return () => window.removeEventListener("auth-change", cekLogin)
  }, [])

  if (!cekSelesai) return <p className='p-10 text-gray-500'>Memuat...</p>

  // Bukan admin? Tendang ke Beranda
  if (!user || user.role !== "owner") return <Navigate to="/" replace />

  return (
    <div className='flex flex-col'>
      <NavbarOwner user={user} />
      <div className='flex'>
        <Sidebar user={user} />
        <Outlet />
      </div>
    </div>
  )
}

export default Layout