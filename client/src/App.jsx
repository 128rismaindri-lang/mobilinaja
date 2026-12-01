import React, { useState } from "react"
import toast, { Toaster } from "react-hot-toast"

// Semua alert() diganti jadi notifikasi cakep: hijau kalau berhasil, merah kalau gagal
window.alert = (pesan) => /berhasil/i.test(pesan) ? toast.success(pesan) : toast.error(pesan)
import Navbar from "./components/Navbar"
import { Route, Routes, useLocation } from "react-router-dom"

import Home from "./pages/Home"
import CarDetails from "./pages/CarDetails"
import Cars from "./pages/Cars"
import MyBookings from "./pages/MyBookings"
import Footer from "./components/Footer"

// OWNER
import Layout from "./pages/owner/Layout"
import Dashboard from "./pages/owner/Dashboard"
import AddCar from "./pages/owner/AddCar"
import ManageCars from "./pages/owner/ManageCars"
import ManageBookings from "./pages/owner/ManageBookings"
import Login from "./components/Login"
import WajibLogin from "./components/WajibLogin"
import Profil from "./pages/Profil"
import ManageUsers from "./pages/owner/ManageUsers"

const App = () => {
  const [showLogin, setShowLogin] = useState(false)
  const location = useLocation()

  const isOwnerPath = location.pathname.startsWith("/owner")

  return (
    <>
      <Toaster position="top-center" />
      {showLogin && <Login setShowLogin={setShowLogin}/>}
      
      {!isOwnerPath && <Navbar setShowLogin={setShowLogin} />}

      <Routes>
        {/* USER */}
        <Route path='/' element={<Home />} />
        <Route path='/car-details/:id' element={<CarDetails setShowLogin={setShowLogin} />} />
        <Route path='/mobil' element={<Cars />} />
        <Route path='/pesanan-saya' element={<WajibLogin setShowLogin={setShowLogin}><MyBookings /></WajibLogin>} />
        <Route path='/profil' element={<WajibLogin setShowLogin={setShowLogin} izinkanAdmin><Profil /></WajibLogin>} />

        {/* OWNER */}
        <Route path='/owner' element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="tambah-mobil" element={<AddCar />} />
          <Route path='kelola-mobil' element={<ManageCars />} />
          <Route path='kelola-pemesanan' element={<ManageBookings />} />
          <Route path='kelola-pengguna' element={<ManageUsers />} />
          <Route path='profil' element={<Profil />} />
        </Route>
      </Routes>

      {!isOwnerPath && <Footer />}
    </>
  )
}

export default App