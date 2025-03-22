"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

const PaymentPage = () => {
  const { data: session } = useSession();
  const router = useRouter();

  // 🔹 Ambil data guest dan reservasi dari sessionStorage
  const [guestData, setGuestData] = useState<any>(null);
  const [reservationData, setReservationData] = useState<any>(null);
  const [paymentMethod, setPaymentMethod] = useState<any>(null);
  const [paymentNotes, setPaymentNotes] = useState("");
  // const [notes, setNotes] = useState(reservationData?.notes || "");

  useEffect(() => {
    const storedGuest = sessionStorage.getItem("guestData");
    const storedReservation = sessionStorage.getItem("reservationData");

    if (storedGuest) setGuestData(JSON.parse(storedGuest));
    if (storedReservation) setReservationData(JSON.parse(storedReservation));
  }, []);

  // 🔹 Handle Konfirmasi Pembayaran (POST ke 3 endpoint)
  const handleConfirmPayment = async () => {
    if (!guestData || !reservationData) {
      alert("Data tidak lengkap!");
      return;
    }

    try {
      let savedGuest;

      // 🔹 1. Cek apakah guest sudah ada berdasarkan ID Card
      const guestCheckRes = await fetch(`http://localhost:5000/api/guests/find/${guestData.idCardNumber}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.accessToken}`,
        },
      });

      if (guestCheckRes.ok) {
        // ✅ Jika guest ditemukan, gunakan data yang ada
        savedGuest = await guestCheckRes.json();
        console.log("✅ Guest sudah ada:", savedGuest);
      } else {
        // ❌ Jika tidak ditemukan, buat guest baru
        const guestCreateRes = await fetch("http://localhost:5000/api/guests", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session?.accessToken}`,
          },
          body: JSON.stringify(guestData),
        });

        if (!guestCreateRes.ok) throw new Error("Gagal menyimpan data tamu");
        savedGuest = await guestCreateRes.json();
        console.log("✅ Guest baru dibuat:", savedGuest);
      }

      // 🔹 2. Simpan Data Reservasi
      const { totalPrice, roomType, roomNumber, roomTypeName, ...reservationPayload } = reservationData;

      const reservationBody = {
        ...reservationPayload,
        guestId: savedGuest.id,
        adults: Number(reservationPayload.adults),
        children: Number(reservationPayload.children),
        status: "PENDING",
      };

      console.log("📌 Reservation Payload:", reservationBody);

      const reservationRes = await fetch("http://localhost:5000/api/reservations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.accessToken}`,
        },
        body: JSON.stringify(reservationBody),
      });

      if (!reservationRes.ok) throw new Error("Gagal menyimpan reservasi");
      const savedReservation = await reservationRes.json();

      // 🔹 3. Simpan Data Pembayaran
      const paymentRes = await fetch("http://localhost:5000/api/payment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.accessToken}`,
        },
        body: JSON.stringify({
          reservationId: savedReservation.id,
          amount: totalPrice,
          paymentMethod,
          notes: paymentNotes, // ✅ Tambahkan notes di sini
        }),
      });

      if (!paymentRes.ok) throw new Error("Gagal menyimpan pembayaran");

      // 🔹 4. Ubah Status Kamar ke OCCUPIED
      const updateRoomRes = await fetch(`http://localhost:5000/api/rooms/${reservationData.roomId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.accessToken}`,
        },
        body: JSON.stringify({ status: "OCCUPIED" }),
      });

      if (!updateRoomRes.ok) throw new Error("Gagal mengubah status kamar!");

      alert("Pembayaran berhasil & kamar ditandai sebagai OCCUPIED!");

      // 🔹 Hapus sessionStorage setelah transaksi berhasil
      sessionStorage.removeItem("guestData");
      sessionStorage.removeItem("reservationData");

      router.push("/dashboard/booking");
    } catch (error) {
      console.error("🚨 Error saat proses pembayaran:", error);
      alert("Terjadi kesalahan, coba lagi.");
    }
  };

  const handleCancel = () => {
    sessionStorage.removeItem("reservationData");
    sessionStorage.removeItem("guestData");
    router.push("/dashboard/booking");
  };

  return (
    <div className="p-6 text-black">
      <h1 className="text-2xl font-bold mb-4">Pembayaran</h1>

      {/* 🔹 Baris Pertama (2 Kolom) */}
      <div className="grid grid-cols-2 gap-4">
        {/* 🔸 Pilih Metode Pembayaran */}
        <div className="border p-4 rounded shadow">
          <h2 className="font-semibold mb-2">Metode Pembayaran</h2>
          <select className="border p-2 rounded w-full" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
            <option value="CASH">Cash</option>
            <option value="CREDIT_CARD">Credit Card</option>
            <option value="DEBIT_CARD">Debit Card</option>
            <option value="TRANSFER">Transfer</option>
            <option value="OTHER">Other</option>
          </select>
          {/* 🔹 Catatan Pembayaran */}
          <div className="mt-5">
            <h2 className="font-semibold mb-2">Catatan Pembayaran</h2>
            <textarea className="border p-2 rounded w-full" placeholder="Tambahkan catatan pembayaran..." value={paymentNotes} onChange={(e) => setPaymentNotes(e.target.value)} />
          </div>
        </div>

        {/* 🔸 Informasi Pemesan */}
        {guestData && (
          <div className="border p-4 rounded shadow">
            <h2 className="font-semibold mb-2">Informasi Pemesan</h2>
            <p>
              <strong>Nama:</strong> {guestData.name}
            </p>
            <p>
              <strong>Email:</strong> {guestData.email}
            </p>
            <p>
              <strong>Telepon:</strong> {guestData.phone}
            </p>
            <p>
              <strong>Alamat:</strong> {guestData.address}
            </p>
            <p>
              <strong>ID Card:</strong> {guestData.idCardNumber}
            </p>
          </div>
        )}
      </div>

      {/* 🔹 Baris Kedua - Rincian Pembayaran */}
      {reservationData && (
        <div className="mt-4 border p-4 rounded shadow">
          <h2 className="font-semibold mb-2">Rincian Pembayaran</h2>
          <div className="flex justify-between">
            <span>Harga Kamar:</span>
            <span>Rp {reservationData.totalPrice.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span>Durasi Menginap:</span>
            <span>{Math.ceil((new Date(reservationData.checkOut).getTime() - new Date(reservationData.checkIn).getTime()) / (1000 * 60 * 60 * 24))} Malam</span>
          </div>
          <div className="flex justify-between font-bold mt-2">
            <span>Total:</span>
            <span>Rp {reservationData.totalPrice.toLocaleString()}</span>
          </div>
        </div>
      )}

      {/* 🔹 Tombol Konfirmasi */}
      <button className="mt-4 bg-blue-500 text-white px-4 py-2 rounded" onClick={handleConfirmPayment}>
        Konfirmasi Pembayaran
      </button>
      <button type="button" onClick={handleCancel} className="bg-red-500 text-white px-4 py-2 rounded-md">
        Cancel
      </button>
    </div>
  );
};

export default PaymentPage;
