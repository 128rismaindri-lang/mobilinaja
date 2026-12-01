import React from 'react'
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || `http://${window.location.hostname}:3000`;
const Login = ({ setShowLogin }) => {

    const [state, setState] = React.useState("masuk");
    const [name, setName] = React.useState("");
    const [email, setEmail] = React.useState("");
    const [password, setPassword] = React.useState("");

        const onSubmitHandler = async (event) => {
        event.preventDefault();
        try {
            const jenis = state === "register" ? "register" : "login";
            const dataKirim = state === "register" ? { name, email, password } : { email, password };

            const res = await fetch(`${BACKEND_URL}/api/user/${jenis}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(dataKirim),
            });
            const data = await res.json();

            if (data.success) {
                localStorage.setItem("token", data.token);
                window.dispatchEvent(new Event("auth-change"));
                alert(state === "register" ? "Akun berhasil dibuat" : "Berhasil masuk");
                setShowLogin(false);
            } else {
                alert(data.message);
            }
        } catch (error) {
            alert("Tidak bisa terhubung ke server. Server backend udah nyala belum?");
        }
    }
    
    return (
        <div 
            onClick={()=> setShowLogin(false)} 
            className='fixed inset-0 z-50 flex items-center justify-center text-sm text-gray-600 bg-black/50'
        >

        <form 
            onSubmit={onSubmitHandler} 
            onClick={(e)=>e.stopPropagation()} 
            className="flex flex-col gap-4 p-8 py-10 w-80 sm:w-[360px] text-gray-500 rounded-xl shadow-2xl border border-gray-200 bg-white"
        >
            <p className="text-2xl font-semibold m-auto">
                <span className="text-primary">Pengguna</span> {state === "masuk" ? "Masuk" : "Daftar"}
            </p>

            {state === "register" && (
                <div className="w-full">
                    <p>Nama</p>
                    <input 
                        onChange={(e) => setName(e.target.value)} 
                        value={name} 
                        placeholder="Masukkan nama" 
                        className="border border-gray-200 rounded w-full p-2 mt-1 outline-primary" 
                        type="text" 
                        required 
                    />
                </div>
            )}

            <div className="w-full">
                <p>Email</p>
                <input 
                    onChange={(e) => setEmail(e.target.value)} 
                    value={email} 
                    placeholder="Masukkan email" 
                    className="border border-gray-200 rounded w-full p-2 mt-1 outline-primary" 
                    type="email" 
                    required 
                />
            </div>

            <div className="w-full">
                <p>Password</p>
                <input 
                    onChange={(e) => setPassword(e.target.value)} 
                    value={password} 
                    placeholder="Masukkan password" 
                    className="border border-gray-200 rounded w-full p-2 mt-1 outline-primary" 
                    type="password" 
                    required 
                />
            </div>

            {state === "register" ? (
                <p className="text-sm">
                    Sudah punya akun? 
                    <span 
                        onClick={() => setState("masuk")} 
                        className="text-primary cursor-pointer ml-1"
                    >
                        Masuk
                    </span>
                </p>
            ) : (
                <p className="text-sm">
                    Belum punya akun? 
                    <span 
                        onClick={() => setState("register")} 
                        className="text-primary cursor-pointer ml-1"
                    >
                        Daftar
                    </span>
                </p>
            )}

            <button className="bg-primary hover:bg-blue-800 transition-all text-white w-full py-2 rounded-md cursor-pointer">
                {state === "register" ? "Buat Akun" : "Masuk"}
            </button>
        </form>
        </div>
    );
};

export default Login