"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

interface Room {
  id: string;
  roomNumber: number;
  status: string;
}

interface RoomType {
  id: string;
  type: string;
  capacity: number;
  facility: string[];
  price: number;
  Room: Room[];
}

const BookingPage = () => {
  const { data: session } = useSession();
  const router = useRouter();
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);

  // ✅ Fetch daftar tipe kamar dari backend
  useEffect(() => {
    const fetchRoomTypes = async () => {
      if (!session?.accessToken) return;

      try {
        const res = await fetch("http://localhost:5000/api/room-types", {
          headers: { Authorization: `Bearer ${session.accessToken}` },
        });

        if (!res.ok) throw new Error("Gagal mengambil data tipe kamar");

        const data = await res.json();
        setRoomTypes(data);
      } catch (error) {
        console.error(error);
      }
    };

    fetchRoomTypes();
  }, [session]);

  // ✅ Simpan kamar yang dipilih ke sessionStorage
  const handleSelectRoom = (roomType: RoomType) => {
    // Cari kamar yang AVAILABLE
    const availableRoom = roomType.Room.find((room) => room.status === "AVAILABLE");

    if (!availableRoom) {
      alert("Maaf, tidak ada kamar yang tersedia untuk tipe ini. Silakan pilih tipe lain.");
      return;
    }

    // Simpan data ke sessionStorage
    const selectedRoomData = {
      roomTypeId: roomType.id,
      roomTypeName: roomType.type,
      capacity: roomType.capacity,
      facility: roomType.facility,
      price: roomType.price,
      roomNumber: availableRoom.roomNumber,
      roomId: availableRoom.id,
    };

    sessionStorage.setItem("selectedRoom", JSON.stringify(selectedRoomData));
    router.push("/booking/payment/"); // Redirect ke halaman pembayaran
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Pilih Tipe Kamar</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {roomTypes.map((roomType) => (
          <div key={roomType.id} className="border rounded-lg p-4 shadow-md">
            <h2 className="text-xl font-semibold">{roomType.type}</h2>
            <p>Capacity: {roomType.capacity} orang</p>
            <p>Fasilitas: {roomType.facility.join(", ")}</p>
            <p className="text-lg font-bold">Rp {roomType.price.toLocaleString()} / malam</p>
            <button onClick={() => handleSelectRoom(roomType)} className="mt-4 bg-blue-500 text-white px-4 py-2 rounded">
              Select
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BookingPage;
