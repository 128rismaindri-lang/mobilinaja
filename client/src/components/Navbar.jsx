import React, { useEffect, useState } from "react";
import { assets, menuLinks } from "../assets/assets";
import { Link, useLocation, useNavigate } from "react-router-dom";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || `http://${window.location.hostname}:3000`;

const Navbar = ({ setShowLogin }) => {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  // Ambil data user yang lagi login (kalau ada token)
  useEffect(() => {
    const ambilUser = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        setUser(null);
        return;
      }
      try {
        const res = await fetch(`${BACKEND_URL}/api/user/data`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (data.success) {
          setUser(data.user);
        } else {
          localStorage.removeItem("token");
          setUser(null);
        }
      } catch (error) {
        setUser(null);
      }
    };

    ambilUser();
    window.addEventListener("auth-change", ambilUser);
    return () => window.removeEventListener("auth-change", ambilUser);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    setUser(null);
    setOpen(false);
    navigate("/");
  };

  const handleSearch = (e) => {
    e.preventDefault()
    if (search.trim()) {
      navigate(`/mobil?search=${encodeURIComponent(search.trim())}`)
      setSearch("")
      setOpen(false)
    }
  }

  return (
    <div
      className={`relative flex items-center justify-between h-16 px-6 md:px-16 lg:px-24 xl:px-32 
      text-gray-600 border-b border-borderColor z-50
      ${location.pathname === "/" ? "bg-light" : "bg-white"}`}
    >
      {/* MOBILE MENU BUTTON */}
      <button
        className="sm:hidden cursor-pointer z-50"
        aria-label="Menu"
        onClick={() => setOpen(!open)}
      >
        <img src={open ? assets.close_icon : assets.menu_icon} alt="menu" />
      </button>

      {/* LOGO */}
      <Link
        to="/"
        className="absolute left-1/2 -translate-x-1/2 sm:left-6 md:left-16 lg:left-24 xl:left-32 top-1/2 -translate-y-1/2"
      >
        <img
          src={assets.logopreview}
          alt="logo"
          className="h-35 w-auto object-contain"
        />
      </Link>

      <div className="w-48 hidden sm:block" />

      {/* MENU */}
      <div
        className={`max-sm:fixed max-sm:h-screen max-sm:w-72 max-sm:top-16 left-0
        flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-8 
        max-sm:p-6 max-sm:border-t max-sm:shadow-lg border-borderColor transition-all duration-300
        max-sm:z-50
        ${location.pathname === "/" ? "bg-light" : "bg-white"} 
        ${open ? "max-sm:translate-x-0" : "max-sm:-translate-x-full"}`}
      >
        {menuLinks.filter(link => !(user?.role === "owner" && link.path === "/pesanan-saya")).map((link, index) => (
          <Link
            key={index}
            to={link.path}
            onClick={() => setOpen(false)}
            className="text-gray-600 hover:text-primary transition-colors w-full sm:w-auto py-1"
          >
            {link.name}
          </Link>
        ))}

        {/* SEARCH */}
        <form onSubmit={handleSearch} className="hidden lg:flex items-center text-sm gap-2 border border-borderColor px-3 rounded-full max-w-56">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="py-1.5 w-full bg-transparent outline-none placeholder-gray-500"
            placeholder="Cari Mobil..."
          />
          <button type="submit">
            <img src={assets.search_icon} alt="Cari Mobil" className="cursor-pointer" />
          </button>
        </form>

        {/* ACTION */}
        <div className="flex max-sm:flex-col items-start sm:items-center gap-4 sm:gap-6 max-sm:mt-2 max-sm:w-full">
                    {user?.role === "owner" && (
            <button
              onClick={() => { navigate("/owner"); setOpen(false) }}
              className="cursor-pointer hover:text-primary transition-colors"
            >
              Dashboard
            </button>
          )}

          {user ? (
            <>
              <Link to="/profil" onClick={() => setOpen(false)} className="text-gray-700 hover:text-primary">Halo, {user.name}</Link>
              <button
                onClick={handleLogout}
                className="cursor-pointer px-8 py-2 bg-primary hover:bg-primary-dull transition-all text-white rounded-lg max-sm:w-full"
              >
                Keluar
              </button>
            </>
          ) : (
            <button
              onClick={() => { setShowLogin(true); setOpen(false) }}
              className="cursor-pointer px-8 py-2 bg-primary hover:bg-primary-dull transition-all text-white rounded-lg max-sm:w-full"
            >
              Masuk
            </button>
          )}
        </div>
      </div>

      {/* OVERLAY */}
      {open && (
        <div
          className="sm:hidden fixed inset-0 top-16 bg-black/30 z-40"
          onClick={() => setOpen(false)}
        />
      )}
    </div>
  );
};

export default Navbar;