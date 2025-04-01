"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import ReservationModal from "@/components/ReservationModal";
import ReservationCalendar from "@/components/ReservationCalendar";

const ReservationManagement = () => {
  const { data: session } = useSession();
  const router = useRouter(); //
  const [reservations, setReservations] = useState([]);
  const [isModalOpen, setModalOpen] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [showPopup, setShowPopup] = useState(false); // Untuk kontrol popup
  const [idCardNumber, setIdCardNumber] = useState(""); // Untuk input ID card
  const [selectedPaymentId, setSelectedPaymentId] = useState(""); // ID pembayaran

  // ✅ Fetch daftar reservasi
  const fetchReservations = async () => {
    if (!session?.accessToken) return;

    try {
      const res = await fetch("http://localhost:5000/api/reservations", {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.accessToken}`,
        },
      });

      if (!res.ok) throw new Error(`Error: ${res.status}`);

      const data = await res.json();
      setReservations(data);
    } catch (error) {
      console.error("Error fetching reservations:", error);
    }
  };

  useEffect(() => {
    if (session) fetchReservations();
  }, [session]);

  // ✅ Handle update status reservasi (Check In / Cancel)
  const handleStatusUpdate = async (reservationId: string, newStatus: string, roomId?: string, paymentId?: string) => {
    if (!session?.accessToken) return;

    try {
      if (newStatus === "CANCELLED") {
        // 🔹 1. Update status reservasi menjadi CANCELLED
        const res1 = await fetch(`http://localhost:5000/api/reservations/${reservationId}/status`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.accessToken}`,
          },
          body: JSON.stringify({ status: "CANCELLED" }),
        });

        if (!res1.ok) throw new Error(`Error updating reservation: ${res1.status}`);

        // 🔹 2. Update status kamar menjadi AVAILABLE jika ada roomId
        if (roomId) {
          const res2 = await fetch(`http://localhost:5000/api/rooms/${roomId}`, {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${session.accessToken}`,
            },
            body: JSON.stringify({ status: "AVAILABLE" }),
          });

          if (!res2.ok) throw new Error(`Error updating room status: ${res2.status}`);
        }

        // 🔹 3. Update status pembayaran menjadi FAILED jika ada paymentId
        if (paymentId) {
          const res3 = await fetch(`http://localhost:5000/api/payment/${paymentId}`, {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${session.accessToken}`,
            },
            body: JSON.stringify({ status: "FAILED" }),
          });

          if (!res3.ok) throw new Error(`Error updating payment status: ${res3.status}`);
        }
      } else {
        // ✅ Update status reservasi seperti biasa
        const res = await fetch(`http://localhost:5000/api/reservations/${reservationId}/status`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.accessToken}`,
          },
          body: JSON.stringify({ status: newStatus }),
        });

        if (!res.ok) throw new Error(`Error updating reservation status to ${newStatus}: ${res.status}`);
      }

      fetchReservations(); // Refresh daftar reservasi setelah perubahan
    } catch (error) {
      console.error(`Error updating reservation status to ${newStatus}:`, error);
    }
  };

  const handleConfirmPayment = async (reservationId: string, paymentId: string) => {
    if (!session?.accessToken) return;

    console.log("Confirming payment for reservation:", reservationId, "with paymentId:", paymentId);

    try {
      // Ambil detail reservasi dulu
      const reservationRes = await fetch(`http://localhost:5000/api/reservations/${reservationId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.accessToken}`,
        },
      });

      if (!reservationRes.ok) throw new Error(`Gagal mengambil data reservasi: ${reservationRes.status}`);

      const reservation = await reservationRes.json();

      // Cek apakah reservasi online atau walk-in
      if (reservation.reservationType === "ONLINE") {
        console.log("Reservasi ini adalah ONLINE. Menampilkan popup input ID Card.");

        setSelectedPaymentId(paymentId); // Simpan paymentId
        setShowPopup(true); // Tampilkan popup input ID Card
        return; // Stop eksekusi untuk menunggu input ID Card
      }

      // Lanjutkan proses pembayaran untuk walk-in
      if (!paymentId) {
        console.error("Error: paymentId is undefined or null");
        return;
      }

      const res1 = await fetch(`http://localhost:5000/api/reservations/${reservationId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.accessToken}`,
        },
        body: JSON.stringify({ status: "OPEN" }),
      });

      if (!res1.ok) throw new Error(`Gagal mengupdate reservasi: ${res1.status}`);

      const res2 = await fetch(`http://localhost:5000/api/payment/${paymentId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.accessToken}`,
        },
        body: JSON.stringify({ status: "COMPLETED" }),
      });

      if (!res2.ok) throw new Error(`Gagal mengupdate pembayaran: ${res2.status}`);

      fetchReservations();
    } catch (error) {
      console.error("Error confirming payment:", error);
    }
  };

  // 🔹 Panggil fetchOnlineReservations saat komponen pertama kali dimuat
  useEffect(() => {
    if (session) {
      fetchReservations(); // Fetch reservasi biasa
    }
  }, [session]);

  return (
    <div className="p-6 text-black">
      <h1 className="text-2xl font-bold mb-4">Daftar Reservasi</h1>
      <button
        onClick={() => router.push("/dashboard/booking/new")} // Navigasi ke halaman tambah reservasi
        className="bg-blue-500 text-white px-4 py-2 rounded"
      >
        Tambah Reservasi
      </button>

      <table className="mt-4 w-full border-collapse border border-gray-300">
        <thead>
          <tr className="bg-gray-200">
            <th className="border border-gray-300 px-4 py-2">Nama Tamu</th>
            <th className="border border-gray-300 px-4 py-2">Nomor Kamar</th>
            <th className="border border-gray-300 px-4 py-2">Check-in</th>
            <th className="border border-gray-300 px-4 py-2">Check-out</th>
            <th className="border border-gray-300 px-4 py-2">Status</th>
            <th className="border border-gray-300 px-4 py-2">Aksi</th>
            <th className="border border-gray-300 px-4 py-2">Jenis</th>
          </tr>
        </thead>
        <tbody>
          {reservations.length > 0 ? (
            reservations.map((res: any) => (
              <tr key={res.id} className="text-center">
                <td className="border border-gray-300 px-4 py-2">{res.guest.name}</td>
                <td className="border border-gray-300 px-4 py-2">{res.room.roomNumber}</td>
                <td className="border border-gray-300 px-4 py-2">{res.checkIn.split("T")[0]}</td>
                <td className="border border-gray-300 px-4 py-2">{res.checkOut.split("T")[0]}</td>
                <td className="border border-gray-300 px-4 py-2">{res.status}</td>
                <td className="border border-gray-300 px-4 py-2 space-x-2">
                  {res.status === "PENDING" && res.payment.length > 0 && (
                    <>
                      <button
                        onClick={() => {
                          setSelectedReservation(res); // Simpan data reservasi sebelum memproses
                          handleConfirmPayment(res.id, res.payment[0]?.id);
                        }}
                        className="bg-blue-500 text-white px-3 py-1 rounded"
                      >
                        Confirm Payment
                      </button>
                      <button onClick={() => handleStatusUpdate(res.id, "CANCELLED", res.room?.id, res.payment[0]?.id)} className="bg-red-500 text-white px-3 py-1 rounded">
                        Cancel
                      </button>
                    </>
                  )}

                  {res.status === "OPEN" && (
                    <>
                      <button onClick={() => handleStatusUpdate(res.id, "CHECKED_IN")} className="bg-green-500 text-white px-3 py-1 rounded">
                        Check In
                      </button>
                      <button onClick={() => handleStatusUpdate(res.id, "CANCELLED", res.room?.id)} className="bg-red-500 text-white px-3 py-1 rounded">
                        Cancel
                      </button>
                    </>
                  )}
                  {res.status === "CHECKED_IN" && (
                    <>
                      <button onClick={() => handleStatusUpdate(res.id, "CHECKED_OUT")} className="bg-blue-500 text-white px-3 py-1 rounded">
                        Check Out
                      </button>
                    </>
                  )}
                </td>
                <td className="border border-gray-300 px-4 py-2">{res.reservationType}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={6} className="border border-gray-300 px-4 py-2 text-center">
                Belum ada reservasi.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Modal Tambah/Edit Reservasi */}
      {isModalOpen && (
        <ReservationModal
          isOpen={isModalOpen}
          onClose={() => {
            setModalOpen(false);
            setSelectedReservation(null);
          }}
          onSave={() => {
            setModalOpen(false);
            setSelectedReservation(null);
            fetchReservations();
          }}
          reservation={selectedReservation}
        />
      )}

      {showPopup && selectedReservation?.id && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white p-5 rounded-lg shadow-lg w-96">
            <h2 className="text-lg font-semibold mb-2">Konfirmasi Identitas</h2>

            {/* 🔹 Tampilkan Nama Tamu & Reservation ID */}
            <p className="text-gray-700 mb-1">
              <strong>Nama Tamu:</strong> {selectedReservation?.guest?.name || "N/A"}
            </p>
            <p className="text-gray-700 mb-4">
              <strong>Reservation ID:</strong> {selectedReservation?.id || "N/A"}
            </p>

            {/* Input ID Card Number */}
            <input type="text" value={idCardNumber} onChange={(e) => setIdCardNumber(e.target.value)} placeholder="Masukkan nomor KTP/Paspor" className="border p-2 w-full rounded-md mb-4" />

            <div className="flex justify-end space-x-2">
              <button className="bg-gray-400 text-white px-4 py-2 rounded-md" onClick={() => setShowPopup(false)}>
                Batal
              </button>
              <button
                className="bg-blue-500 text-white px-4 py-2 rounded-md"
                onClick={async () => {
                  if (!selectedReservation?.guest?.id) return;
                  if (!idCardNumber.trim()) {
                    alert("ID Card Number tidak boleh kosong.");
                    return;
                  }

                  try {
                    // 1️⃣ Update data tamu dengan ID Card Number
                    const updateGuestRes = await fetch(`http://localhost:5000/api/guests/${selectedReservation.guest.id}`, {
                      method: "PUT",
                      headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${session?.accessToken}`,
                      },
                      body: JSON.stringify({
                        idCardNumber,
                      }),
                    });

                    if (!updateGuestRes.ok) throw new Error("Gagal memperbarui ID Card Number.");

                    console.log("✅ Guest ID Card Number updated successfully.");

                    // 2️⃣ Update status reservasi menjadi OPEN
                    const updateReservationRes = await fetch(`http://localhost:5000/api/reservations/${selectedReservation.id}`, {
                      method: "PUT",
                      headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${session?.accessToken}`,
                      },
                      body: JSON.stringify({ status: "OPEN" }),
                    });

                    if (!updateReservationRes.ok) throw new Error("Gagal mengupdate reservasi.");

                    console.log("✅ Reservation status updated to OPEN.");

                    // 3️⃣ Update status pembayaran menjadi COMPLETED
                    if (selectedPaymentId) {
                      const updatePaymentRes = await fetch(`http://localhost:5000/api/payment/${selectedPaymentId}`, {
                        method: "PATCH",
                        headers: {
                          "Content-Type": "application/json",
                          Authorization: `Bearer ${session?.accessToken}`,
                        },
                        body: JSON.stringify({ status: "COMPLETED" }),
                      });

                      if (!updatePaymentRes.ok) throw new Error("Gagal mengupdate status pembayaran.");

                      console.log("✅ Payment status updated to COMPLETED.");
                    }

                    // 4️⃣ Tutup popup dan refresh data reservasi
                    setShowPopup(false);
                    setIdCardNumber("");
                    fetchReservations();
                  } catch (error) {
                    console.error("❌ Error:", error);
                  }
                }}
              >
                Konfirmasi
              </button>
            </div>
          </div>
        </div>
      )}

      <ReservationCalendar />
    </div>
  );
};

export default ReservationManagement;
