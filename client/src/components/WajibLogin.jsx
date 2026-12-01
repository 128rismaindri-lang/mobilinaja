import React, { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { BACKEND_URL } from '../utils/api'

// Penjaga halaman: kalau belum login, isi halamannya nggak ditampilkan
const WajibLogin = ({ children, setShowLogin, izinkanAdmin = false }) => {
  const [status, setStatus] = useState("cek") // cek | boleh | tidak

  useEffect(() => {
    const cek = async () => {
      const token = localStorage.getItem("token")
      if (!token) return setStatus("tidak")
      try {
        const res = await fetch(`${BACKEND_URL}/api/user/data`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        const data = await res.json()
        if (!data.success) setStatus("tidak")
        else setStatus(data.user.role === "owner" ? "admin" : "boleh")
      } catch (error) {
        setStatus("tidak")
      }
    }

    cek()
    window.addEventListener("auth-change", cek)
    return () => window.removeEventListener("auth-change", cek)
  }, [])

  if (status === "cek") {
    return <p className='text-center text-gray-500 py-20'>Memuat...</p>
  }

  // Admin nggak punya "Pesanan Saya", arahkan ke halaman kelola pemesanan
    if (status === "admin" && !izinkanAdmin) {
    return <Navigate to="/owner/kelola-pemesanan" replace />
  }

  if (status === "tidak") {
    return (
      <div className='flex flex-col items-center gap-4 py-24 text-gray-600'>
        <p>Silakan masuk dulu untuk melihat pesanan kamu.</p>
        <button
          onClick={() => setShowLogin(true)}
          className='px-8 py-2 bg-primary hover:bg-primary-dull transition-all text-white rounded-lg cursor-pointer'
        >
          Masuk
        </button>
      </div>
    )
  }

  return children
}

export default WajibLogin