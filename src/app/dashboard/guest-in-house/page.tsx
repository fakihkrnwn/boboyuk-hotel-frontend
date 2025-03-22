"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";

const GuestInHouse = () => {
  const { data: session } = useSession();
  const [guests, setGuests] = useState([]);

  const fetchGuests = async () => {
    if (!session?.accessToken) return;

    try {
      const res = await fetch("http://localhost:5000/api/guests", {
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
        },
      });

      if (!res.ok) throw new Error("Gagal fetch daftar tamu");

      const data = await res.json();

      // ✅ Filter hanya tamu dengan reservasi aktif
      const inHouseGuests = data
        .flatMap((guest: any) =>
          guest.reservations.map((res: any) => ({
            id: res.id,
            name: guest.name,
            roomNumber: res.room?.roomNumber || "N/A",
            checkIn: res.checkIn,
            checkOut: res.checkOut,
            adults: res.adults,
            children: res.children,
            status: res.status,
            notes: res.notes,
          }))
        )
        .filter((res: any) => ["OPEN", "CHECKED_IN", "CHECKED_OUT"].includes(res.status));

      setGuests(inHouseGuests);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (session) fetchGuests();
  }, [session]);

  return (
    <div className="p-6 text-black">
      <h1 className="text-2xl font-bold mb-4">Guest In-House</h1>

      <table className="mt-4 w-full border-collapse border border-gray-300">
        <thead>
          <tr className="bg-gray-200">
            <th className="border border-gray-300 px-4 py-2">Nama Tamu</th>
            <th className="border border-gray-300 px-4 py-2">Nomor Kamar</th>
            <th className="border border-gray-300 px-4 py-2">Check-in</th>
            <th className="border border-gray-300 px-4 py-2">Check-out</th>
            <th className="border border-gray-300 px-4 py-2">Pax</th>
            <th className="border border-gray-300 px-4 py-2">Status</th>
            <th className="border border-gray-300 px-4 py-2">notes</th>
          </tr>
        </thead>
        <tbody>
          {guests.length > 0 ? (
            guests.map((guest: any) => (
              <tr key={guest.id} className="text-center">
                <td className="border border-gray-300 px-4 py-2">{guest.name}</td>
                <td className="border border-gray-300 px-4 py-2">{guest.roomNumber}</td>
                <td className="border border-gray-300 px-4 py-2">{new Date(guest.checkIn).toLocaleDateString()}</td>
                <td className="border border-gray-300 px-4 py-2">{new Date(guest.checkOut).toLocaleDateString()}</td>
                <td className="border border-gray-300 px-4 py-2">
                  {guest.adults} Adults, {guest.children} Children
                </td>
                <td className="border border-gray-300 px-4 py-2">{guest.status}</td>
                <td className="border border-gray-300 px-4 py-2">{guest.notes}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={6} className="border border-gray-300 px-4 py-2 text-center">
                Tidak ada tamu yang menginap saat ini.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default GuestInHouse;
