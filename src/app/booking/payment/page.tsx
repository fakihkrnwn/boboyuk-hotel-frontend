"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

const PaymentPage = () => {
  const router = useRouter();

  // State untuk menyimpan data user
  const [userData, setUserData] = useState({
    fullName: "",
    email: "",
    phone: "",
    notes: "",
  });

  // State untuk menyimpan data reservasi
  const [reservation, setReservation] = useState<any>(null);

  useEffect(() => {
    const storedRoomData = sessionStorage.getItem("selectedRoom");
    const storedReservationData = sessionStorage.getItem("bookingData");

    if (storedRoomData && storedReservationData) {
      const roomData = JSON.parse(storedRoomData);
      let reservationData = JSON.parse(storedReservationData);

      // Hitung jumlah malam
      const checkInDate = new Date(reservationData.checkIn);
      const checkOutDate = new Date(reservationData.checkOut);
      const nightCount = Math.max(1, (checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24));

      // Hitung total harga
      const totalPrice = roomData.price * nightCount;

      // Update reservation state
      setReservation({
        roomId: roomData.roomId,
        roomNumber: roomData.roomNumber,
        roomTypeName: roomData.roomTypeName,
        capacity: roomData.capacity,
        facility: roomData.facility,
        price: roomData.price,
        checkIn: reservationData.checkIn,
        checkOut: reservationData.checkOut,
        nightCount,
        totalPrice,
      });

      // ✅ Simpan totalPrice ke dalam bookingData di sessionStorage
      const updatedBookingData = {
        ...reservationData,
        totalPrice, // Tambahkan total harga
      };
      sessionStorage.setItem("bookingData", JSON.stringify(updatedBookingData));

      console.log("Updated bookingData:", updatedBookingData);
    } else {
      // Redirect ke halaman booking jika data tidak ditemukan
      router.push("/booking");
    }
  }, [router]);

  // Handle perubahan input data diri
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setUserData({ ...userData, [name]: value });
  };

  // Handle klik tombol "Lanjut ke Pembayaran"
  const handleProceedToPayment = () => {
    if (!userData.fullName || !userData.email || !userData.phone) {
      alert("Harap lengkapi semua data diri sebelum melanjutkan.");
      return;
    }

    // Simpan data user di sessionStorage
    sessionStorage.setItem("userData", JSON.stringify(userData));

    // Redirect ke halaman konfirmasi pembayaran
    router.push("/booking/payment/confirm");
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Detail Pembayaran</h1>

      {/* Section 1: Data Diri */}
      <div className="mb-6 p-4 border rounded-lg shadow">
        <h2 className="text-lg font-semibold mb-3">Data Pemesan</h2>
        <input type="text" name="fullName" placeholder="Nama Lengkap" value={userData.fullName} onChange={handleInputChange} className="border p-2 rounded w-full mb-3" />
        <input type="email" name="email" placeholder="Email" value={userData.email} onChange={handleInputChange} className="border p-2 rounded w-full mb-3" />
        <input type="tel" name="phone" placeholder="Nomor Telepon" value={userData.phone} onChange={handleInputChange} className="border p-2 rounded w-full mb-3" />
        <textarea name="notes" placeholder="Catatan Reservasi (Opsional)" value={userData.notes} onChange={handleInputChange} className="border p-2 rounded w-full"></textarea>
      </div>

      {/* Section 2: Rincian Pembayaran */}
      {reservation && (
        <div className="p-4 border rounded-lg shadow mb-6">
          <h2 className="text-lg font-semibold mb-3">Rincian Pembayaran</h2>
          <p>
            <strong>Room Type:</strong> {reservation.roomTypeName}
          </p>
          <p>
            <strong>Nomor Kamar:</strong> {reservation.roomNumber}
          </p>
          <p>
            <strong>Check-in:</strong> {new Date(reservation.checkIn).toLocaleDateString()}
          </p>
          <p>
            <strong>Check-out:</strong> {new Date(reservation.checkOut).toLocaleDateString()}
          </p>
          <p>
            <strong>Lama Menginap:</strong> {reservation.nightCount} malam
          </p>
          <p className="text-lg font-bold mt-3">Total Harga: Rp {reservation.totalPrice.toLocaleString()}</p>
        </div>
      )}

      {/* Tombol Lanjut */}
      <button onClick={handleProceedToPayment} className="bg-blue-500 text-white px-4 py-2 rounded w-full">
        Lanjut ke Pembayaran
      </button>
    </div>
  );
};

export default PaymentPage;
