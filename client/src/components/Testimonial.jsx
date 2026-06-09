import React from 'react'

const testimonials = [
  {
    text: "Mobilin Aja selalu jadi pilihan saya saat mengatur perjalanan klien. Prosesnya cepat, mobilnya bersih, dan sangat profesional..",
    name: "Pratama Saputra",
    role: "Travel Consultant",
    image: "https://images.unsplash.com/photo-1633332755192-727a05c4013d?q=80&w=200"
  },
  {
    text: "Sebagai tour guide, kenyamanan mobil itu penting. Di Mobilin Aja, unitnya selalu terawat dan bikin perjalanan jadi lebih lancar.",
    name: "Dimas Aditya Nugroho",
    role: "Tour Guide",
    image: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200"
  },
  {
    text: "Mobilin Aja sangat membantu mobilitas kerja saya. Booking mudah dan armadanya selalu siap dipakai kapan saja.",
    name: "Fajar Ramadhan",
    role: "Karyawan Swasta",
    image: "https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=200&auto=format&fit=crop&q=60"
  },
  {
    text: "Saya sering sewa untuk kebutuhan event, dan pelayanannya selalu konsisten. Timnya responsif dan sangat bisa diandalkan.",
    name: "Andika Surya",
    role: "Event Organizer (EO)",
    image: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=200&auto=format&fit=crop&q=60"
  },
  {
    text: "Road trip jadi lebih menyenangkan! Mobilnya nyaman, tampilannya juga keren buat konten. Recommended banget!",
    name: "Nadya Putri Maharani",
    role: "Content Creator & Travel Blogger",
    image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=100"
  },
  {
    text: "Untuk operasional usaha, saya butuh kendaraan yang fleksibel. Mobilin Aja kasih solusi praktis dengan harga yang masuk akal.",
    name: "Bagas Wicaksono",
    role: "Pengusaha UMKM",
    image: "https://raw.githubusercontent.com/prebuiltui/prebuiltui/main/assets/userImage/userImage1.png"
  }
]

const Testimonial = () => {

  const renderStars = () => {
    return Array(5).fill(0).map((_, i) => (
      <svg
        key={i}
        xmlns="http://www.w3.org/2000/svg"
        width="16"
        height="16"
        fill="#737373"
        viewBox="0 0 24 24"
      >
        <path d="M12 2.3l2.3 4.7 5.2.8-3.8 3.7.9 5.2L12 18.4 7.4 16.7l.9-5.2-3.8-3.7 5.2-.8L12 2.3z"/>
      </svg>
    ))
  }

  const renderRow = (items, reverse = false) => (
    <div className="relative overflow-hidden">
      {/* gradient kiri */}
      <div className="absolute left-0 top-0 bottom-0 w-28 bg-gradient-to-r from-[#FAFAFA] to-transparent z-10 pointer-events-none" />
      {/* gradient kanan */}
      <div className="absolute right-0 top-0 bottom-0 w-28 bg-gradient-to-l from-[#FAFAFA] to-transparent z-10 pointer-events-none" />

      <div className={`flex gap-6 ${reverse ? 'animate-scroll-reverse' : 'animate-scroll'}`}>
        {[...items, ...items].map((item, index) => (
          <div
            key={index}
            className="bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-4 shrink-0 w-[350px]"
          >
            <div className="flex mb-4">
              {renderStars()}
            </div>

            <p className="text-neutral-700 text-sm mb-6">
              {item.text}
            </p>

            <div className="flex items-center gap-3">
              <img
                src={item.image}
                alt={item.name}
                className="w-11 h-11 rounded-full object-cover"
              />
              <div>
                <p className="font-medium text-neutral-800 text-sm">
                  {item.name}
                </p>
                <p className="text-neutral-600 text-sm">
                  {item.role}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )

  return (
    <section className="bg-[#FAFAFA] py-16 px-4">
      <div className="max-w-6xl mx-auto">

        <div className="text-center mb-8">
          <div className="inline-block bg-neutral-100 border border-neutral-400 rounded-full px-4 py-1 mb-3">
            <span className="text-xs text-neutral-600">Kepercayaan Pelanggan, Prioritas Kami.</span>
          </div>

          <h2 className="text-4xl md:text-5xl font-medium text-neutral-900 mb-4">
            Kenapa Mereka Memilih Mobilin Aja?
          </h2>

          <p className="text-neutral-600 text-sm max-w-96 mx-auto">
            Testimoni dari mereka yang sudah menikmati perjalanan nyaman bersama kami.
          </p>
        </div>

        <div className="space-y-6">
          {renderRow(testimonials.slice(0, 3))}
          {renderRow(testimonials.slice(3, 6), true)}
        </div>

      </div>
    </section>
  )
}

export default Testimonial