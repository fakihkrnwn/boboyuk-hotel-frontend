"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import RoomTypeModal from "@/components/RoomTypeModal";

const RoomManagement = () => {
  const { data: session } = useSession();
  const [roomTypes, setRoomTypes] = useState([]);
  const [isModalOpen, setModalOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  let counter = 1;

  // ✅ 1. Pindahkan fetchRoomTypes ke luar agar bisa dipanggil ulang
  const fetchRoomTypes = async () => {
    if (!session?.accessToken) {
      console.error("Token tidak tersedia.");
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/api/room-types", {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.accessToken}`, // ✅ Pakai accessToken
        },
      });

      if (!res.ok) {
        throw new Error(`Error: ${res.status}`);
      }

      const data = await res.json();
      setRoomTypes(data);
    } catch (error) {
      console.error("Error fetching room types:", error);
    }
  };

  // ✅ 2. Panggil fetchRoomTypes di useEffect saat session berubah
  useEffect(() => {
    if (session) {
      fetchRoomTypes();
    }
  }, [session]);

  // ✅ 3. Handle save tipe kamar (POST/PUT)
  const handleSave = async (roomData: any) => {
    if (!session?.accessToken) {
      console.error("Token tidak tersedia.");
      return;
    }

    const method = selectedRoom ? "PUT" : "POST";
    const url = selectedRoom ? `http://localhost:5000/api/room-types/${selectedRoom.id}` : "http://localhost:5000/api/room-types";

    try {
      await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.accessToken}`, // ✅ Pakai accessToken
        },
        body: JSON.stringify(roomData),
      });

      setModalOpen(false);
      setSelectedRoom(null);
      fetchRoomTypes(); // ✅ Refresh data setelah update
    } catch (error) {
      console.error("Error saving room type:", error);
    }
  };

  // ✅ 4. Handle delete tipe kamar
  const handleDelete = async (id: string) => {
    if (!session?.accessToken) {
      alert("Token tidak tersedia.");
      return;
    }

    if (!confirm("Yakin ingin menghapus tipe kamar ini?")) return;

    try {
      const res = await fetch(`http://localhost:5000/api/room-types/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
        },
      });

      if (!res.ok) {
        const errorData = await res.json(); // Ambil pesan error dari backend
        throw new Error(errorData.message || "Gagal menghapus tipe kamar.");
      }

      alert("Tipe kamar berhasil dihapus.");
      fetchRoomTypes(); // Refresh data setelah penghapusan
    } catch (error: any) {
      alert(`Error: ${error.message}`);
      console.error("Error deleting room type:", error);
    }
  };

  return (
    <div className="p-6 text-black">
      <h1 className="text-2xl font-bold mb-4">Room Type List</h1>
      <button onClick={() => setModalOpen(true)} className="bg-blue-500 text-white px-4 py-2 rounded">
        Add Room Type
      </button>

      <table className="mt-4 w-full border-collapse border border-gray-300">
        <thead>
          <tr className="bg-gray-200">
            <th className="border border-gray-300 px-4 py-2">No.</th>
            <th className="border border-gray-300 px-4 py-2">Room Type</th>
            <th className="border border-gray-300 px-4 py-2">Capacity</th>
            <th className="border border-gray-300 px-4 py-2">Facility</th>
            <th className="border border-gray-300 px-4 py-2">Price</th>
            <th className="border border-gray-300 px-4 py-2">Action</th>
          </tr>
        </thead>
        <tbody>
          {roomTypes.length > 0 ? (
            roomTypes.map((room: any) => (
              <tr key={room.id} className="text-center">
                <td className="border border-gray-300 px-4 py-2">{counter++}</td>
                <td className="border border-gray-300 px-4 py-2">{room.type}</td>
                <td className="border border-gray-300 px-4 py-2">{room.capacity} pax</td>
                <td className="border border-gray-300 px-4 py-2">{room.facility.join(", ")}</td>
                <td className="border border-gray-300 px-4 py-2">Rp.{room.price}/night</td>
                <td className="border border-gray-300 px-4 py-2">
                  <button
                    onClick={() => {
                      setSelectedRoom(room);
                      setModalOpen(true);
                    }}
                    className="bg-yellow-500 text-white px-3 py-1 rounded mr-2"
                  >
                    Edit
                  </button>
                  <button onClick={() => handleDelete(room.id)} className="bg-red-500 text-white px-3 py-1 rounded">
                    Hapus
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={4} className="border border-gray-300 px-4 py-2 text-center">
                Belum ada tipe kamar.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Modal Tambah/Edit Room */}
      {isModalOpen && (
        <RoomTypeModal
          isOpen={isModalOpen}
          onClose={() => {
            setModalOpen(false);
            setSelectedRoom(null);
          }}
          onSave={handleSave}
          room={selectedRoom}
        />
      )}
    </div>
  );
};

export default RoomManagement;
