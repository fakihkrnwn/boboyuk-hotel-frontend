"use client";

import { fetchWithAuth } from "@/utils/api";
import { useState, useEffect } from "react";

const ReservationModal = ({ isOpen, onClose, onSave, reservation }) => {
  const [formData, setFormData] = useState({
    guestId: "",
    roomId: "",
    checkIn: "",
    checkOut: "",
    status: "PENDING",
  });

  useEffect(() => {
    if (reservation) {
      setFormData({
        guestId: reservation.guestId,
        roomId: reservation.roomId,
        checkIn: reservation.checkIn.split("T")[0],
        checkOut: reservation.checkOut.split("T")[0],
        status: reservation.status,
      });
    } else {
      setFormData({
        guestId: "",
        roomId: "",
        checkIn: "",
        checkOut: "",
        status: "PENDING",
      });
    }
  }, [reservation]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const method = reservation ? "PUT" : "POST";
      const url = reservation ? `http://localhost:5000/api/reservations/${reservation.id}` : "http://localhost:5000/api/reservations";

      await fetchWithAuth(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      onSave();
    } catch (error) {
      console.error("Error saving reservation:", error);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
      <div className="bg-white p-6 rounded shadow-lg w-96">
        <h2 className="text-xl font-bold mb-4">{reservation ? "Edit Reservasi" : "Tambah Reservasi"}</h2>
        <form onSubmit={handleSubmit}>
          <input name="guestId" value={formData.guestId} onChange={handleChange} placeholder="Guest ID" className="w-full p-2 border rounded mb-2" />
          <input name="roomId" value={formData.roomId} onChange={handleChange} placeholder="Room ID" className="w-full p-2 border rounded mb-2" />
          <input type="date" name="checkIn" value={formData.checkIn} onChange={handleChange} className="w-full p-2 border rounded mb-2" />
          <input type="date" name="checkOut" value={formData.checkOut} onChange={handleChange} className="w-full p-2 border rounded mb-2" />
          <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded w-full">
            Simpan
          </button>
        </form>
      </div>
    </div>
  );
};

export default ReservationModal;
