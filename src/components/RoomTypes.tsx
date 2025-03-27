"use client";

import { useState, useEffect } from "react";
import { FaArrowDown } from "react-icons/fa";

export default function RoomTypes() {
  const [roomTypes, setRoomTypes] = useState<any[]>([]);
  const [openRoomIndex, setOpenRoomIndex] = useState<number | null>(null);

  useEffect(() => {
    const fetchRoomTypes = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/room-types");
        const data = await response.json();
        setRoomTypes(data);
      } catch (error) {
        console.error("Gagal mengambil data tipe kamar:", error);
      }
    };
    fetchRoomTypes();
  }, []);

  return (
    <div>
      <h3 className="text-xl font-semibold mb-4">Fasilitas Tiap Tipe Kamar</h3>
      <div className="space-y-4">
        {roomTypes.length === 0 ? (
          <p className="text-gray-500">Memuat data kamar...</p>
        ) : (
          roomTypes.map((room, index) => (
            <div key={room.id} className="border rounded-lg p-4 bg-white shadow-md">
              <button className="flex justify-between w-full text-left text-lg font-semibold" onClick={() => setOpenRoomIndex(openRoomIndex === index ? null : index)}>
                {room.type}
                <FaArrowDown className={`transition-transform ${openRoomIndex === index ? "rotate-180" : ""}`} />
              </button>
              {openRoomIndex === index && (
                <ul className="mt-2 text-gray-600 list-disc pl-6">
                  {room.facility.map((detail: string, i: number) => (
                    <li key={i}>{detail}</li>
                  ))}
                </ul>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
