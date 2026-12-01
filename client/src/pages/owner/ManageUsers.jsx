import React, { useEffect, useState } from 'react'
import Title from '../../components/owner/Title'
import { BACKEND_URL, fotoUrl } from '../../utils/api'

const FOTO_DEFAULT = "https://images.unsplash.com/photo-1633332755192-727a05c4013d?q=80&w=300"

const ManageUsers = () => {

  const [users, setUsers] = useState([])
  const [memuat, setMemuat] = useState(true)
  const [resetId, setResetId] = useState(null) // akun yang lagi direset
  const [pwBaru, setPwBaru] = useState('')

  const headerToken = () => ({ Authorization: `Bearer ${localStorage.getItem("token")}` })

  // Ambil semua akun
  useEffect(() => {
    fetch(`${BACKEND_URL}/api/user/admin/semua`, { headers: headerToken() })
      .then(res => res.json())
      .then(data => {
        if (data.success) setUsers(data.users)
        else alert(data.message)
      })
      .catch(() => alert("Tidak bisa terhubung ke server"))
      .finally(() => setMemuat(false))
  }, [])

  // Reset password tanpa perlu password lama
  const resetPassword = async (user) => {
    if (pwBaru.length < 8) return alert("Password baru minimal 8 karakter")
    try {
      const res = await fetch(`${BACKEND_URL}/api/user/admin/${user._id}/password`, {
        method: "PATCH",
        headers: { ...headerToken(), "Content-Type": "application/json" },
        body: JSON.stringify({ newPassword: pwBaru }),
      })
      const data = await res.json()
      alert(data.message)
      if (data.success) {
        setResetId(null)
        setPwBaru('')
      }
    } catch (error) {
      alert("Tidak bisa terhubung ke server")
    }
  }

  return (
    <div className='px-4 pt-10 md:px-10 w-full'>

      <Title title="Kelola Pengguna" subTitle="Lihat semua akun yang terdaftar dan reset password pengguna yang lupa." />

      <p className='text-sm text-gray-500 mt-4'>Total {users.length} akun</p>

      <div className='w-full rounded-md overflow-hidden border border-borderColor mt-3'>
        <table className='w-full border-collapse text-left text-sm text-gray-600'>
          <thead className='text-gray-500'>
            <tr>
              <th className="p-3 font-medium">Pengguna</th>
              <th className="p-3 font-medium">Peran</th>
              <th className="p-3 font-medium max-sm:hidden">Terdaftar</th>
              <th className="p-3 font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {memuat && (
              <tr><td colSpan={4} className='p-6 text-center text-gray-400'>Memuat...</td></tr>
            )}
            {users.map((user) => (
              <tr key={user._id} className='border-t border-borderColor'>

                <td className='p-3'>
                  <div className='flex items-center gap-2'>
                    <img src={user.image ? fotoUrl(user.image) : FOTO_DEFAULT} alt="" className='h-9 w-9 rounded-full object-cover shrink-0' />
                    <div>
                      <p className='font-medium text-gray-700'>{user.name}</p>
                      <p className='text-xs text-gray-400'>{user.email}</p>
                    </div>
                  </div>
                </td>

                <td className='p-3'>
                  <span className={`px-2 py-1 rounded-full text-xs ${user.role === 'owner' ? 'bg-primary/10 text-primary' : 'bg-gray-100 text-gray-500'}`}>
                    {user.role === 'owner' ? 'Admin' : 'Pelanggan'}
                  </span>
                </td>

                <td className='p-3 max-sm:hidden'>{user.createdAt?.split('T')[0]}</td>

                <td className='p-3'>
                  {resetId === user._id ? (
                    <div className='flex flex-wrap items-center gap-2'>
                      <input
                        type="text"
                        placeholder="Password baru (min 8)"
                        value={pwBaru}
                        onChange={e => setPwBaru(e.target.value)}
                        className='border border-borderColor rounded-md px-2 py-1 text-xs outline-none'
                      />
                      <button onClick={() => resetPassword(user)} className='px-3 py-1 text-xs bg-primary text-white rounded-md cursor-pointer'>Simpan</button>
                      <button onClick={() => { setResetId(null); setPwBaru('') }} className='px-3 py-1 text-xs border border-borderColor rounded-md cursor-pointer'>Batal</button>
                    </div>
                  ) : (
                    <button
                      onClick={() => { setResetId(user._id); setPwBaru('') }}
                      className='px-3 py-1 text-xs border border-borderColor rounded-md hover:bg-gray-50 cursor-pointer'
                    >
                      Reset Password
                    </button>
                  )}
                </td>

              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  )
}

export default ManageUsers