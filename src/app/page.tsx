"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react"; // ✅ Import signOut
import BookingModal from "@/components/BookingModal";

export default function HomePage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const router = useRouter();

  // ✅ Simpan data ke sessionStorage dan pindah ke halaman booking
  const handleConfirm = (bookingData: any) => {
    sessionStorage.setItem("bookingData", JSON.stringify(bookingData));
    setIsModalOpen(false);
    router.push("/booking");
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-100 text-black">
      <h1 className="text-4xl font-bold mb-4">Selamat Datang di Hotel XYZ</h1>
      <p className="text-lg text-gray-600 mb-6">Nikmati pengalaman menginap terbaik bersama kami.</p>

      <button onClick={() => setIsModalOpen(true)} className="px-6 py-3 bg-blue-600 text-white text-lg font-semibold rounded-md hover:bg-blue-700 transition">
        Booking Now
      </button>
      <button onClick={() => signOut()} className="flex items-center gap-3 p-2 mt-4 text-red-400 hover:bg-gray-800 rounded-md transition-all">
        <span>Logout</span>
      </button>

      {/* Modal */}
      <BookingModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onConfirm={handleConfirm} />
    </div>
  );
}
