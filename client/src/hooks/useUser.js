import { useEffect, useState } from "react";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || `http://${window.location.hostname}:3000`;

// Ambil data user yang lagi login. Kalau belum login / token nggak valid, hasilnya null.
const useUser = () => {
  const [user, setUser] = useState(null);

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

  return user;
};

export default useUser;