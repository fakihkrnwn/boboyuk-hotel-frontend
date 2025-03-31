"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import ReservationModal from "@/components/ReservationModal";

const ReservationManagement = () => {
  const { data: session } = useSession();
  const router = useRouter(); //
  const [reservations, setReservations] = useState([]);
  const [isModalOpen, setModalOpen] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [onlineReservations, setOnlineReservations] = useState([]);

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
      // Cek apakah paymentId ada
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

  const handleConfirmOnlinePayment = async (reservationId: string, paymentId: string, roomId: string) => {
    if (!session?.accessToken) return;

    console.log("Confirming online payment for reservation:", reservationId);

    try {
      // 1️⃣ Update status reservasi menjadi "OPEN"
      const res1 = await fetch(`http://localhost:5000/api/online-reservations/${reservationId}/confirm-payment`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.accessToken}`,
        },
      });

      if (!res1.ok) throw new Error(`Gagal mengupdate status reservasi online: ${res1.status}`);

      // 2️⃣ Update status pembayaran menjadi "COMPLETED"
      const res2 = await fetch(`http://localhost:5000/api/payment/${paymentId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.accessToken}`,
        },
        body: JSON.stringify({ status: "COMPLETED" }),
      });

      if (!res2.ok) throw new Error(`Gagal mengupdate status pembayaran: ${res2.status}`);

      // 3️⃣ Update status kamar menjadi "OCCUPIED"
      const res3 = await fetch(`http://localhost:5000/api/rooms/${roomId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.accessToken}`,
        },
        body: JSON.stringify({ status: "OCCUPIED" }),
      });

      if (!res3.ok) throw new Error(`Gagal mengupdate status kamar: ${res3.status}`);

      // 🔄 Refresh daftar reservasi online setelah konfirmasi
      fetchOnlineReservations();
    } catch (error) {
      console.error("Error confirming online payment:", error);
    }
  };

  // ✅ Fetch daftar reservasi online
  const fetchOnlineReservations = async () => {
    if (!session?.accessToken) return;

    try {
      const res = await fetch("http://localhost:5000/api/online-reservations", {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.accessToken}`,
        },
      });

      if (!res.ok) throw new Error(`Error: ${res.status}`);

      const data = await res.json();
      setOnlineReservations(data);
    } catch (error) {
      console.error("Error fetching online reservations:", error);
    }
  };

  // 🔹 Panggil fetchOnlineReservations saat komponen pertama kali dimuat
  useEffect(() => {
    if (session) {
      fetchReservations(); // Fetch reservasi biasa
      fetchOnlineReservations(); // Fetch reservasi online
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
                      <button onClick={() => handleConfirmPayment(res.id, res.payment[0]?.id)} className="bg-blue-500 text-white px-3 py-1 rounded">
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

      <h1 className="text-2xl font-bold mt-8">Daftar Reservasi Online</h1>

      <table className="mt-4 w-full border-collapse border border-gray-300">
        <thead>
          <tr className="bg-gray-200">
            <th className="border border-gray-300 px-4 py-2">Nama</th>
            <th className="border border-gray-300 px-4 py-2">Email</th>
            <th className="border border-gray-300 px-4 py-2">Telepon</th>
            <th className="border border-gray-300 px-4 py-2">Nomor Kamar</th>
            <th className="border border-gray-300 px-4 py-2">Check-in</th>
            <th className="border border-gray-300 px-4 py-2">Check-out</th>
            <th className="border border-gray-300 px-4 py-2">Status</th>
            <th className="border border-gray-300 px-4 py-2">Aksi</th>
            <th className="border border-gray-300 px-4 py-2">Jenis</th>
          </tr>
        </thead>
        <tbody>
          {onlineReservations.length > 0 ? (
            onlineReservations.map((res: any) => (
              <tr key={res.id} className="text-center">
                <td className="border border-gray-300 px-4 py-2">{res.fullName}</td>
                <td className="border border-gray-300 px-4 py-2">{res.email}</td>
                <td className="border border-gray-300 px-4 py-2">{res.phone}</td>
                <td className="border border-gray-300 px-4 py-2">{res.room.roomNumber}</td>
                <td className="border border-gray-300 px-4 py-2">{res.checkIn.split("T")[0]}</td>
                <td className="border border-gray-300 px-4 py-2">{res.checkOut.split("T")[0]}</td>
                <td className="border border-gray-300 px-4 py-2">{res.status}</td>
                <td className="border border-gray-300 px-4 py-2 space-x-2">
                  {res.status === "PENDING" && res.paymentId && (
                    <>
                      <button onClick={() => handleConfirmOnlinePayment(res.id, res.paymentId, res.room?.id)} className="bg-blue-500 text-white px-3 py-1 rounded">
                        Confirm Payment
                      </button>

                      <button onClick={() => handleStatusUpdate(res.id, "CANCELLED")} className="bg-red-500 text-white px-3 py-1 rounded">
                        Batalkan
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={7} className="border border-gray-300 px-4 py-2 text-center">
                Belum ada reservasi online.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default ReservationManagement;
