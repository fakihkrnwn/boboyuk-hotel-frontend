"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

const PaymentConfirmPage = () => {
  const router = useRouter();

  // State untuk menyimpan data pemesan, reservasi, dan kamar yang dipilih
  const [userData, setUserData] = useState<any>(null);
  const [reservation, setReservation] = useState<any>(null);
  const [selectedRoom, setSelectedRoom] = useState<any>(null);
  const [paymentMethod, setPaymentMethod] = useState("CREDIT_CARD");

  // Ambil data dari sessionStorage saat halaman dimuat
  useEffect(() => {
    const storedUserData = sessionStorage.getItem("userData");
    const storedReservation = sessionStorage.getItem("bookingData");
    const storedSelectedRoom = sessionStorage.getItem("selectedRoom");

    if (storedUserData && storedReservation && storedSelectedRoom) {
      setUserData(JSON.parse(storedUserData));
      setReservation(JSON.parse(storedReservation));
      setSelectedRoom(JSON.parse(storedSelectedRoom));
    } else {
      // Redirect ke halaman booking jika data tidak lengkap
      router.push("/booking");
    }
  }, [router]);

  // Handle klik tombol "Bayar Sekarang"
  const handlePayment = async () => {
    if (!userData || !reservation || !selectedRoom) {
      alert("Data tidak lengkap, silakan kembali ke halaman booking.");
      return;
    }

    try {
      // 1️⃣ Kirim request ke API pembayaran terlebih dahulu
      const paymentResponse = await fetch("http://localhost:5000/api/payment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: reservation.totalPrice,
          paymentMethod: paymentMethod,
          fullName: userData.fullName,
          email: userData.email,
          notes: "Online Booking",
        }),
      });

      const paymentResult = await paymentResponse.json();

      if (!paymentResponse.ok) {
        alert(`Gagal memproses pembayaran: ${paymentResult.message}`);
        return;
      }
      const paymentId = paymentResult.id; // Ambil paymentId dari response
      console.log(paymentId);

      // 2️⃣ Simpan reservasi dengan menyertakan `paymentId`
      const reservationResponse = await fetch("http://localhost:5000/api/online-reservations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName: userData.fullName,
          email: userData.email,
          phone: userData.phone,
          checkIn: reservation.checkIn,
          checkOut: reservation.checkOut,
          adults: reservation.adults,
          children: reservation.children,
          roomId: selectedRoom.roomId,
          paymentId: paymentId, // ✅ Kirim paymentId yang didapatkan sebelumnya
          paymentMethod: paymentMethod,
          notes: userData.notes || "",
        }),
      });

      const reservationResult = await reservationResponse.json();

      if (reservationResponse.ok) {
        // ✅ Hapus data dari sessionStorage setelah reservasi berhasil
        sessionStorage.removeItem("userData");
        sessionStorage.removeItem("bookingData");
        sessionStorage.removeItem("selectedRoom");
        sessionStorage.removeItem("reservationId");

        alert("Pembayaran berhasil! Reservasi Anda telah dikonfirmasi.");
        router.push("/");
      } else {
        alert(`Gagal menyimpan reservasi: ${reservationResult.message}`);
      }
    } catch (error) {
      console.error("Error processing payment:", error);
      alert("Terjadi kesalahan saat memproses pembayaran.");
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Konfirmasi Pembayaran</h1>

      <div className="grid grid-cols-2 gap-6">
        {/* Pilih Metode Pembayaran */}
        <div className="border p-4 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-3">Metode Pembayaran</h2>
          <select className="border p-2 rounded w-full" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
            <option value="CREDIT_CARD">Kartu Kredit</option>
            <option value="DEBIT_CARD">Kartu Debit</option>
            <option value="TRANSFER">Transfer Bank</option>
            <option value="OTHER">Lainnya</option>
          </select>
        </div>

        {/* Informasi Pemesan & Pesanan */}
        {userData && reservation && selectedRoom && (
          <div className="border p-4 rounded-lg shadow">
            <h2 className="text-lg font-semibold mb-3">Informasi Pemesan</h2>
            <p>
              <strong>Nama:</strong> {userData.fullName}
            </p>
            <p>
              <strong>Email:</strong> {userData.email}
            </p>
            <p>
              <strong>Telepon:</strong> {userData.phone}
            </p>
            <p>
              <strong>Catatan:</strong> {userData.notes || "-"}
            </p>

            <h2 className="text-lg font-semibold mt-4 mb-3">Detail Pesanan</h2>
            <p>
              <strong>Room Type:</strong> {selectedRoom.roomTypeName}
            </p>
            <p>
              <strong>Nomor Kamar:</strong> {selectedRoom.roomNumber}
            </p>
            <p>
              <strong>Check-in:</strong> {reservation.checkIn}
            </p>
            <p>
              <strong>Check-out:</strong> {reservation.checkOut}
            </p>
            <p>
              <strong>Lama Menginap:</strong> {reservation.nightCount} malam
            </p>
          </div>
        )}
      </div>

      {/* Rincian Pembayaran */}
      {reservation && (
        <div className="mt-6 border p-4 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-3">Rincian Pembayaran</h2>
          <p>
            <strong>Total Harga:</strong> Rp {reservation.totalPrice}
          </p>
        </div>
      )}

      {/* Tombol Bayar Sekarang */}
      <button onClick={handlePayment} className="bg-blue-500 text-white px-4 py-2 rounded w-full mt-6">
        Bayar Sekarang
      </button>
    </div>
  );
};

export default PaymentConfirmPage;
