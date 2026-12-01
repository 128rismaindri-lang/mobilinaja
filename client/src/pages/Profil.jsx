import React, { useEffect, useState } from 'react'
import { BACKEND_URL, fotoUrl } from '../utils/api'

const FOTO_DEFAULT = "https://images.unsplash.com/photo-1633332755192-727a05c4013d?q=80&w=300"

const Profil = () => {

  const [user, setUser] = useState(null)
  const [nama, setNama] = useState('')
  const [foto, setFoto] = useState(null)
  const [menyimpan, setMenyimpan] = useState(false)

  const [pwLama, setPwLama] = useState('')
  const [pwBaru, setPwBaru] = useState('')
  const [pwUlang, setPwUlang] = useState('')

  const headerToken = () => ({ Authorization: `Bearer ${localStorage.getItem("token")}` })

  // Ambil data akun yang lagi login
  useEffect(() => {
    fetch(`${BACKEND_URL}/api/user/data`, { headers: headerToken() })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setUser(data.user)
          setNama(data.user.name)
        }
      })
      .catch(() => alert("Tidak bisa terhubung ke server"))
  }, [])

  // Simpan nama + foto
  const simpanProfil = async (e) => {
    e.preventDefault()
    const formData = new FormData()
    formData.append("name", nama)
    if (foto) formData.append("image", foto)

    setMenyimpan(true)
    try {
      const res = await fetch(`${BACKEND_URL}/api/user/profil`, {
        method: "PATCH",
        headers: headerToken(),
        body: formData,
      })
      const data = await res.json()
      alert(data.message)
      if (data.success) {
        setUser(data.user)
        setFoto(null)
        window.dispatchEvent(new Event("auth-change")) // biar navbar & sidebar ikut ganti
      }
    } catch (error) {
      alert("Tidak bisa terhubung ke server")
    }
    setMenyimpan(false)
  }

  // Ganti password sendiri (pakai password lama)
  const gantiPassword = async (e) => {
    e.preventDefault()
    if (pwBaru !== pwUlang) return alert("Konfirmasi password baru tidak sama")
    try {
      const res = await fetch(`${BACKEND_URL}/api/user/password`, {
        method: "PATCH",
        headers: { ...headerToken(), "Content-Type": "application/json" },
        body: JSON.stringify({ oldPassword: pwLama, newPassword: pwBaru }),
      })
      const data = await res.json()
      alert(data.message)
      if (data.success) {
        setPwLama('')
        setPwBaru('')
        setPwUlang('')
      }
    } catch (error) {
      alert("Tidak bisa terhubung ke server")
    }
  }

  if (!user) return <p className='p-10 text-gray-500'>Memuat...</p>

  const kotakInput = 'border border-borderColor rounded-md px-3 py-2 mt-1 w-full outline-none'

  return (
    <div className='px-6 md:px-10 py-10 w-full max-w-2xl text-sm text-gray-600'>

      <h1 className='text-3xl font-semibold text-gray-800'>Profil Saya</h1>
      <p className='text-gray-500 mt-1'>Atur data akun kamu</p>

      {/* Data profil */}
      <form onSubmit={simpanProfil} className='mt-8 p-6 border border-borderColor rounded-xl flex flex-col gap-4'>

        <div className='flex items-center gap-4'>
          <label htmlFor="foto-profil" className='cursor-pointer'>
            <img
              src={foto ? URL.createObjectURL(foto) : (user.image ? fotoUrl(user.image) : FOTO_DEFAULT)}
              alt="foto profil"
              className='h-20 w-20 rounded-full object-cover border border-borderColor'
            />
            <input type="file" id="foto-profil" accept="image/*" hidden onChange={e => setFoto(e.target.files[0])} />
          </label>
          <div>
            <p className='font-medium text-gray-800'>{user.name}</p>
            <p className='text-xs text-gray-400'>Klik foto untuk mengganti</p>
          </div>
        </div>

        <div>
          <p>Nama</p>
          <input type="text" required maxLength={50} value={nama} onChange={e => setNama(e.target.value)} className={kotakInput} />
        </div>

        <div>
          <p>Email</p>
          <input type="email" value={user.email} disabled className={`${kotakInput} bg-gray-50 text-gray-400`} />
        </div>

        <div>
          <p>Peran</p>
          <input type="text" value={user.role === 'owner' ? 'Admin' : 'Pelanggan'} disabled className={`${kotakInput} bg-gray-50 text-gray-400`} />
        </div>

        <button disabled={menyimpan} className='w-max px-6 py-2 bg-primary hover:bg-primary-dull text-white rounded-lg cursor-pointer disabled:opacity-60'>
          {menyimpan ? "Menyimpan..." : "Simpan Profil"}
        </button>
      </form>

      {/* Ganti password */}
      <form onSubmit={gantiPassword} className='mt-6 p-6 border border-borderColor rounded-xl flex flex-col gap-4'>
        <h2 className='text-lg font-medium text-gray-800'>Ganti Password</h2>

        <div>
          <p>Password Lama</p>
          <input type="password" required value={pwLama} onChange={e => setPwLama(e.target.value)} className={kotakInput} />
        </div>
        <div>
          <p>Password Baru (minimal 8 karakter)</p>
          <input type="password" required minLength={8} value={pwBaru} onChange={e => setPwBaru(e.target.value)} className={kotakInput} />
        </div>
        <div>
          <p>Ulangi Password Baru</p>
          <input type="password" required value={pwUlang} onChange={e => setPwUlang(e.target.value)} className={kotakInput} />
        </div>

        <p className='text-xs text-gray-400'>Lupa password lama? Hubungi admin untuk reset password.</p>

        <button className='w-max px-6 py-2 bg-primary hover:bg-primary-dull text-white rounded-lg cursor-pointer'>
          Ganti Password
        </button>
      </form>

    </div>
  )
}

export default Profil