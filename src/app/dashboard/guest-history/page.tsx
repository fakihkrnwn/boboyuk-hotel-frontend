"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { fetchWithAuth } from "@/utils/api";

export default function GuestHistory() {
  const [guests, setGuests] = useState([]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [filterDate, setFilterDate] = useState("");

  useEffect(() => {
    const fetchGuestHistory = async () => {
      try {
        const res = await fetchWithAuth("http://localhost:5000/api/guests/history", {
          method: "GET",
        });

        if (!res.ok) throw new Error("Gagal mengambil data riwayat tamu");

        const data = await res.json();
        setGuests(data);
      } catch (err) {
        console.error("Error fetching guest history:", err);
      }
    };

    fetchGuestHistory();
  }, []);

  const filteredGuests = guests.filter((guest) => guest.reservations.some((res) => (filterDate ? res.checkIn.startsWith(filterDate) : true)));

  return (
    <div className="p-6 text-black">
      <h1 className="text-2xl font-semibold mb-4">Guest History</h1>

      {/* Filter berdasarkan tanggal check-in */}
      <div className="mb-4">
        <label className="mr-2">Filter Check-in:</label>
        <input type="date" className="border p-1" onChange={(e) => setFilterDate(e.target.value)} />
      </div>

      {/* Tabel Data Tamu */}
      <table className="min-w-full bg-white border border-gray-200 shadow-md">
        <thead>
          <tr className="bg-gray-100">
            <th className="border px-4 py-2">Nama</th>
            <th className="border px-4 py-2">ID Card Number</th>
            <th className="border px-4 py-2">Email</th>
            <th className="border px-4 py-2">Nomor Telepon</th>
            <th className="border px-4 py-2">Alamat</th>
            <th className="border px-4 py-2">Total Reservasi</th>
            <th className="border px-4 py-2">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {filteredGuests.map((guest) => (
            <>
              <tr key={guest.id} className="border-b">
                <td className="border px-4 py-2">{guest.name}</td>
                <td className="border px-4 py-2">{guest.idCardNumber}</td>
                <td className="border px-4 py-2">{guest.email}</td>
                <td className="border px-4 py-2">{guest.phone}</td>
                <td className="border px-4 py-2">{guest.address}</td>
                <td className="border px-4 py-2">{guest.reservations.length}</td>
                <td className="border px-4 py-2">
                  <button className="bg-blue-500 text-white px-4 py-1 rounded" onClick={() => setExpanded(guest.id === expanded ? null : guest.id)}>
                    {expanded === guest.id ? "Tutup" : "Lihat Riwayat"}
                  </button>
                </td>
              </tr>

              {/* Expandable Row untuk menampilkan riwayat reservasi */}
              {expanded === guest.id && (
                <tr>
                  <td colSpan={6} className="bg-gray-50 px-4 py-2">
                    <h3 className="text-lg font-semibold">Riwayat Menginap:</h3>
                    <table className="w-full border mt-2">
                      <thead>
                        <tr className="bg-gray-200">
                          <th className="border px-2 py-1">Reservasi ID</th>
                          <th className="border px-2 py-1">Nomor Kamar</th>
                          <th className="border px-2 py-1">Tipe Kamar</th>
                          <th className="border px-2 py-1">Check-in</th>
                          <th className="border px-2 py-1">Check-out</th>
                          <th className="border px-2 py-1">Jumlah Tamu</th>
                          <th className="border px-2 py-1">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {guest.reservations.map((res) => (
                          <tr key={res.id}>
                            <td className="border px-2 py-1">{res.id}</td>
                            <td className="border px-2 py-1">{res.room.roomNumber}</td>
                            <td className="border px-2 py-1">{res.room.roomType.type}</td>
                            <td className="border px-2 py-1">{new Date(res.checkIn).toLocaleDateString()}</td>
                            <td className="border px-2 py-1">{new Date(res.checkOut).toLocaleDateString()}</td>
                            <td className="border px-2 py-1">
                              {res.adults} Dewasa, {res.children} Anak
                            </td>
                            <td className="border px-2 py-1">{res.status}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </td>
                </tr>
              )}
            </>
          ))}
        </tbody>
      </table>
    </div>
  );
}
