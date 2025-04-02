"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import BookingModal from "@/components/BookingModal";
import FAQSection from "@/components/FAQSection"; // ✅ Import FAQ Section
import HotelFacilities from "@/components/HotelFacilities"; // ✅ Import Hotel Facilities
import { FaWhatsapp } from "react-icons/fa"; // ✅ Import ikon WhatsApp

export default function HomePage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const router = useRouter();

  // ✅ Simpan data ke sessionStorage dan pindah ke halaman booking
  const handleConfirm = (bookingData: any) => {
    sessionStorage.setItem("bookingData", JSON.stringify(bookingData));
    setIsModalOpen(false);
    router.push("/booking");
  };

  const whatsappNumber = "6285211112222"; // Ganti dengan nomor WhatsApp hotel
  const whatsappMessage = encodeURIComponent("Halo, saya ingin menyampaikan pengaduan terkait layanan hotel.");

  return (
    <div className="relative flex flex-col items-center justify-center min-h-screen bg-gray-100 text-black">
      {/* 🔹 Navbar di Sudut Kanan Atas */}
      <div className="absolute top-4 right-6">
        <button onClick={() => router.push("/auth/login")} className="px-4 py-2 bg-gray-800 text-white text-sm font-semibold rounded-md hover:bg-gray-900 transition">
          Login Admin
        </button>
      </div>

      <h1 className="text-4xl font-bold mb-4">Selamat Datang di Hotel XYZ</h1>
      <p className="text-lg text-gray-600 mb-6">Nikmati pengalaman menginap terbaik bersama kami.</p>

      <button onClick={() => setIsModalOpen(true)} className="px-6 py-3 bg-blue-600 text-white text-lg font-semibold rounded-md hover:bg-blue-700 transition">
        Booking Now
      </button>

      {/* 🔹 Fasilitas Hotel & Tipe Kamar */}
      <HotelFacilities />

      {/* FAQ - Permintaan Layanan Kamar */}
      <FAQSection />

      {/* Tombol WhatsApp di sudut kanan bawah */}
      <a
        href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 flex items-center gap-3 px-4 py-2 bg-green-500 text-white rounded-full shadow-lg hover:bg-green-600 transition"
      >
        <FaWhatsapp className="text-2xl" />
        <span className="text-lg font-semibold">Pengaduan</span>
      </a>

      {/* Modal */}
      <BookingModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onConfirm={handleConfirm} />
    </div>
  );
}
