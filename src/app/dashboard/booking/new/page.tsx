"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

const NewBookingPage = () => {
  const { data: session } = useSession();
  const router = useRouter();

  const [formData, setFormData] = useState({
    checkIn: "",
    checkOut: "",
    adults: 1,
    children: 0,
    roomType: "",
    roomNumber: "",
    roomTypeName: "",
    roomId: "",
    totalPrice: 0, // Harga total berdasarkan tipe kamar yang dipilih
  });

  const [roomTypes, setRoomTypes] = useState([]); // Data tipe kamar
  const [availableRooms, setAvailableRooms] = useState([]); // Data nomor kamar

  // ✅ Fetch daftar tipe kamar
  const fetchRoomTypes = async () => {
    if (!session?.accessToken) return;

    try {
      const res = await fetch("http://localhost:5000/api/room-types", {
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
        },
      });

      if (!res.ok) throw new Error("Gagal fetch tipe kamar");

      const data = await res.json();
      setRoomTypes(data);
    } catch (error) {
      console.error(error);
    }
  };

  // ✅ Fetch daftar nomor kamar berdasarkan tipe kamar yang dipilih
  const fetchAvailableRooms = async (roomTypeId: string) => {
    if (!session?.accessToken || !roomTypeId) return;

    try {
      const res = await fetch(`http://localhost:5000/api/rooms?roomTypeId=${roomTypeId}`, {
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
        },
      });

      if (!res.ok) throw new Error("Gagal fetch kamar");

      const data = await res.json();

      // Hanya ambil kamar dengan status "AVAILABLE"
      setAvailableRooms(data); // Simpan semua kamar, tidak hanya AVAILABLE
    } catch (error) {
      console.error(error);
    }
  };

  // 🔄 Fetch data saat komponen dimount
  useEffect(() => {
    if (session) fetchRoomTypes();
  }, [session]);

  // 🔄 Fetch nomor kamar saat roomType berubah
  useEffect(() => {
    if (formData.roomType) fetchAvailableRooms(formData.roomType);
  }, [formData.roomType]);

  // ✅ Hitung total harga saat checkIn, checkOut, atau roomType berubah
  useEffect(() => {
    if (formData.checkIn && formData.checkOut && formData.roomType) {
      const checkInDate = new Date(formData.checkIn);
      const checkOutDate = new Date(formData.checkOut);
      const nightCount = Math.max(0, (checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24)); // Hitung jumlah malam
      const selectedRoomType = roomTypes.find((room: any) => room.id === formData.roomType);

      if (selectedRoomType) {
        setFormData((prev) => ({
          ...prev,
          totalPrice: selectedRoomType.price * nightCount,
        }));
      }
    }
  }, [formData.checkIn, formData.checkOut, formData.roomType, roomTypes]);

  // ✅ Handle perubahan form
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;

    if (name === "roomType") {
      const selectedRoomType = roomTypes.find((room: any) => room.id === value);
      setFormData({
        ...formData,
        roomType: value,
        roomTypeName: selectedRoomType ? selectedRoomType.type : "",
        totalPrice: selectedRoomType ? selectedRoomType.price : 0,
        roomNumber: "", // Reset roomNumber & roomId saat ganti tipe kamar
        roomId: "",
      });
    } else if (name === "roomNumber") {
      const selectedRoom = availableRooms.find((room: any) => String(room.id) === value); // Pastikan tipe cocok
      setFormData({
        ...formData,
        roomNumber: value,
        roomId: selectedRoom ? selectedRoom.id : "",
      });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  // ✅ Simpan data sementara & redirect ke halaman konfirmasi
  const handleConfirm = () => {
    if (!formData.checkIn || !formData.checkOut || !formData.roomType || !formData.roomNumber) {
      alert("Harap lengkapi semua data reservasi!");
      return;
    }

    // Simpan data di sessionStorage
    sessionStorage.setItem("reservationData", JSON.stringify(formData));

    // Redirect ke halaman konfirmasi
    router.push("/dashboard/booking/new/payment");
  };

  return (
    <div className="p-6 text-black">
      <h1 className="text-2xl font-bold mb-4">Tambah Reservasi</h1>

      {/* Form Tanggal & Pax */}
      <div className="mb-4 flex space-x-4">
        <input type="date" name="checkIn" value={formData.checkIn} onChange={handleChange} className="border p-2 rounded w-1/4" />
        <input type="date" name="checkOut" value={formData.checkOut} onChange={handleChange} className="border p-2 rounded w-1/4" />
        <input type="number" name="adults" value={formData.adults} onChange={handleChange} className="border p-2 rounded w-1/6" min="1" placeholder="Adults" />
        <input type="number" name="children" value={formData.children} onChange={handleChange} className="border p-2 rounded w-1/6" min="0" placeholder="Children" />
      </div>

      {/* Form Pilih Tipe Kamar & Nomor Kamar */}
      <div className="flex space-x-4">
        {/* Pilih Tipe Kamar */}
        <div className="w-1/2">
          <label className="block mb-2 font-semibold">Tipe Kamar</label>
          <select name="roomType" value={formData.roomType} onChange={handleChange} className="border p-2 rounded w-full">
            <option value="">Pilih Tipe Kamar</option>
            {roomTypes.map((type: any) => (
              <option key={type.id} value={type.id}>
                {type.type} - Rp {type.price} / malam
              </option>
            ))}
          </select>
        </div>

        {/* Pilih Nomor Kamar */}
        <div className="w-1/2">
          <label className="block mb-2 font-semibold">Nomor Kamar</label>
          <select name="roomNumber" value={formData.roomNumber} onChange={handleChange} className="border p-2 rounded w-full">
            <option value="">Pilih Nomor Kamar</option>
            {availableRooms.map((room: any) => (
              <option key={room.id} value={room.status === "AVAILABLE" ? room.id : ""} disabled={room.status !== "AVAILABLE"}>
                {room.roomNumber} ({room.status})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tombol Confirm */}
      <button className="mt-4 bg-blue-500 text-white px-4 py-2 rounded" onClick={handleConfirm}>
        Konfirmasi Reservasi
      </button>
      <div className="mt-4">
        <p className="text-lg font-semibold">
          Total Harga: <span className="text-blue-600">Rp {formData.totalPrice.toLocaleString()}</span>
        </p>
      </div>
    </div>
  );
};

export default NewBookingPage;
