"use client";

import { FaConciergeBell, FaDumbbell, FaSwimmer, FaWifi, FaCar } from "react-icons/fa";
import RoomTypes from "./RoomTypes";

const generalFacilities = [
  { icon: <FaSwimmer className="text-blue-500 text-2xl" />, name: "Kolam Renang" },
  { icon: <FaConciergeBell className="text-yellow-500 text-2xl" />, name: "Restoran & Room Service" },
  { icon: <FaDumbbell className="text-red-500 text-2xl" />, name: "Gym & Spa" },
  { icon: <FaWifi className="text-green-500 text-2xl" />, name: "WiFi Gratis di Seluruh Area" },
  { icon: <FaCar className="text-gray-700 text-2xl" />, name: "Parkir Gratis" },
];

export default function HotelFacilities() {
  return (
    <div className="mt-12 w-full max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold text-center mb-6">Informasi Fasilitas Hotel</h2>

      {/* Fasilitas Umum */}
      <div className="mb-8">
        <h3 className="text-xl font-semibold mb-4">Fasilitas Umum</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {generalFacilities.map((facility, index) => (
            <div key={index} className="flex items-center gap-3 p-4 bg-white shadow-md rounded-lg">
              {facility.icon}
              <span className="text-lg">{facility.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Fasilitas per Tipe Kamar (Menggunakan Komponen RoomTypes) */}
      <RoomTypes />
    </div>
  );
}
