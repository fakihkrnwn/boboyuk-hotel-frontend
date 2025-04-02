"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { fetchWithAuth } from "@/utils/api";

const RoomTypeModal = ({ isOpen, onClose, onSave, room }) => {
  const { data: session } = useSession();
  const isEdit = !!room; // ✅ Cek apakah modal digunakan untuk edit
  const [roomTypeData, setRoomTypeData] = useState({
    type: room?.type || "",
    capacity: room?.capacity || 1,
    price: room?.price || 0,
    facility: room?.facility ? room.facility.join(", ") : "",
  });

  const [roomNumbers, setRoomNumbers] = useState([]);
  const [newRoomNumber, setNewRoomNumber] = useState("");

  useEffect(() => {
    if (isEdit) {
      setRoomTypeData({
        type: room.type || "",
        capacity: room.capacity || 1,
        price: room.price || 0,
        facility: room.facility ? room.facility.join(", ") : "",
      });
      fetchRooms(room.id);
    }
  }, [room]);

  const fetchRooms = async (roomTypeId) => {
    try {
      const res = await fetch(`http://localhost:5000/api/rooms?roomTypeId=${roomTypeId}`);
      const data = await res.json();
      setRoomNumbers(data);
    } catch (error) {
      console.error("Error fetching rooms:", error);
    }
  };

  const handleAssignRoom = async () => {
    if (!newRoomNumber.trim()) return alert("Masukkan nomor kamar!");

    if (!session?.accessToken) {
      console.error("Token tidak tersedia.");
      return;
    }

    try {
      const res = await fetchWithAuth("http://localhost:5000/api/rooms", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.accessToken}`,
        },
        body: JSON.stringify({
          roomNumber: Number(newRoomNumber),
          roomTypeId: room.id,
          status: "AVAILABLE",
        }),
      });

      if (!res.ok) {
        throw new Error(`Error: ${res.status}`);
      }

      setNewRoomNumber("");
      fetchRooms(room.id);
    } catch (error) {
      console.error("Error assigning room:", error);
    }
  };

  const handleDeleteRoom = async (id, status) => {
    if (status !== "AVAILABLE") {
      return alert("Kamar hanya bisa dihapus jika statusnya AVAILABLE.");
    }

    if (!confirm("Yakin ingin menghapus kamar ini?")) return;

    if (!session?.accessToken) {
      console.error("Token tidak tersedia.");
      return;
    }

    try {
      const res = await fetchWithAuth(`http://localhost:5000/api/rooms/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
        },
      });

      if (!res.ok) {
        if (res.status === 400 || res.status === 409) {
          return alert("Room tidak bisa dihapus karena masih memiliki reservasi terkait.");
        }
        throw new Error(`Error: ${res.status}`);
      }

      fetchRooms(room.id);
    } catch (error) {
      console.error("Error deleting room:", error);
      alert("Terjadi kesalahan saat menghapus room.");
    }
  };

  return (
    isOpen && (
      <div className="fixed inset-0 bg-gray-800 bg-opacity-50 flex justify-center items-center">
        <div className={`bg-white p-6 rounded-lg ${isEdit ? "w-[600px]" : "w-[400px]"}`}>
          <h2 className="text-lg font-bold mb-4">{isEdit ? "Edit Room Type" : "Add Room Type"}</h2>

          {isEdit ? (
            // ✅ Layout saat EDIT (Dua Kolom)
            <div className="grid grid-cols-2 gap-4">
              {/* Sisi Kiri - Edit Informasi Tipe Kamar */}
              <div>
                <label className="block text-sm font-medium">Tipe Kamar</label>
                <input type="text" value={roomTypeData.type} onChange={(e) => setRoomTypeData({ ...roomTypeData, type: e.target.value })} className="w-full p-2 border rounded" />

                <label className="block text-sm font-medium mt-2">Kapasitas</label>
                <input type="number" value={roomTypeData.capacity} onChange={(e) => setRoomTypeData({ ...roomTypeData, capacity: Number(e.target.value) })} className="w-full p-2 border rounded" />

                <label className="block text-sm font-medium mt-2">Harga</label>
                <input type="number" value={roomTypeData.price} onChange={(e) => setRoomTypeData({ ...roomTypeData, price: Number(e.target.value) })} className="w-full p-2 border rounded" />

                <label className="block text-sm font-medium mt-2">Fasilitas</label>
                <input type="text" value={roomTypeData.facility} onChange={(e) => setRoomTypeData({ ...roomTypeData, facility: e.target.value })} className="w-full p-2 border rounded" />
              </div>

              {/* Sisi Kanan - Assign & Daftar Kamar */}
              <div>
                <h3 className="text-md font-semibold mb-2">Assign Room Number</h3>
                <div className="flex gap-2">
                  <input type="number" value={newRoomNumber} onChange={(e) => setNewRoomNumber(e.target.value)} className="w-full p-2 border rounded" />
                  <button onClick={handleAssignRoom} className="bg-blue-500 text-white px-3 py-2 rounded">
                    Assign
                  </button>
                </div>

                <ul className="mt-4">
                  {roomNumbers.map((room) => (
                    <li key={room.id} className="flex justify-between items-center border-b py-2">
                      <span>
                        Room {room.roomNumber} - {room.status}
                      </span>
                      <button onClick={() => handleDeleteRoom(room.id, room.status)} className="bg-red-500 text-white px-2 py-1 rounded text-sm">
                        Hapus
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            // ✅ Layout saat TAMBAH (Hanya 1 Kolom)
            <div>
              <label className="block text-sm font-medium">Room Type</label>
              <input type="text" value={roomTypeData.type} onChange={(e) => setRoomTypeData({ ...roomTypeData, type: e.target.value })} className="w-full p-2 border rounded" />

              <label className="block text-sm font-medium mt-2">Capacity</label>
              <input type="number" value={roomTypeData.capacity} onChange={(e) => setRoomTypeData({ ...roomTypeData, capacity: Number(e.target.value) })} className="w-full p-2 border rounded" />

              <label className="block text-sm font-medium mt-2">Price</label>
              <input type="number" value={roomTypeData.price} onChange={(e) => setRoomTypeData({ ...roomTypeData, price: Number(e.target.value) })} className="w-full p-2 border rounded" />

              <label className="block text-sm font-medium mt-2">Facility</label>
              <input type="text" value={roomTypeData.facility} onChange={(e) => setRoomTypeData({ ...roomTypeData, facility: e.target.value })} className="w-full p-2 border rounded" />
            </div>
          )}

          <div className="mt-4 flex justify-end">
            <button onClick={onClose} className="bg-gray-500 text-white px-4 py-2 rounded mr-2">
              Cancel
            </button>
            <button onClick={() => onSave(roomTypeData)} className="bg-green-500 text-white px-4 py-2 rounded">
              Save
            </button>
          </div>
        </div>
      </div>
    )
  );
};

export default RoomTypeModal;
