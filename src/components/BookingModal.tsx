"use client";

import { useState } from "react";

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (bookingData: any) => void;
}

const BookingModal: React.FC<BookingModalProps> = ({ isOpen, onClose, onConfirm }) => {
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white p-6 rounded-lg shadow-lg w-96">
        <h2 className="text-xl font-bold mb-4">Buat Reservasi</h2>

        <label className="block mb-2">Check-in</label>
        <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className="w-full p-2 border rounded mb-4" />

        <label className="block mb-2">Check-out</label>
        <input type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} className="w-full p-2 border rounded mb-4" />

        <label className="block mb-2">Adults</label>
        <input type="number" value={adults} min={1} onChange={(e) => setAdults(parseInt(e.target.value))} className="w-full p-2 border rounded mb-4" />

        <label className="block mb-2">Children</label>
        <input type="number" value={children} min={0} onChange={(e) => setChildren(parseInt(e.target.value))} className="w-full p-2 border rounded mb-4" />

        <div className="flex justify-end space-x-2">
          <button onClick={onClose} className="px-4 py-2 bg-gray-500 text-white rounded">
            Cancel
          </button>
          <button onClick={() => onConfirm({ checkIn, checkOut, adults, children })} className="px-4 py-2 bg-blue-600 text-white rounded">
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
};

export default BookingModal;
