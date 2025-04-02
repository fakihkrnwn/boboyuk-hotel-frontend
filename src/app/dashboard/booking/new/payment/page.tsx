// "use client";

// import { useEffect, useState } from "react";
// import { useRouter } from "next/navigation";
// import axios from "axios"; // 🔹 Import axios untuk fetch data

// export default function PaymentPage() {
//   const router = useRouter();

//   const storedReservation = typeof window !== "undefined" ? sessionStorage.getItem("reservationData") : null;
//   const initialReservation = storedReservation ? JSON.parse(storedReservation) : null;

//   const [reservation, setReservation] = useState(initialReservation);
//   const [guest, setGuest] = useState({
//     name: "",
//     email: "",
//     phone: "",
//     address: "",
//     idCardNumber: "",
//   });

//   // 🔹 Function untuk handle perubahan input
//   const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const { name, value } = e.target;
//     setGuest((prev) => ({ ...prev, [name]: value }));
//   };

//   // 🔹 Search Guest by ID Card Number
//   useEffect(() => {
//     if (guest.idCardNumber.length >= 5) {
//       // Cari hanya jika input minimal 8 karakter
//       axios
//         .get(`http://localhost:5000/api/guests/find/${guest.idCardNumber}`)
//         .then((res) => {
//           if (res.data) {
//             setGuest(res.data); // Isi otomatis jika ditemukan
//           }
//         })
//         .catch(() => console.log("Guest not found, continue manual input."));
//     }
//   }, [guest.idCardNumber]);

//   // 🔹 Handle Submit Form
//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     sessionStorage.setItem("guestData", JSON.stringify(guest));
//     router.push("/dashboard/booking/new/confirm");
//   };

//   const handleCancel = () => {
//     sessionStorage.removeItem("reservationData");
//     sessionStorage.removeItem("guestData");
//     router.push("/dashboard/booking");
//   };

//   if (!reservation) return <p>Data reservasi tidak ditemukan!</p>;

//   return (
//     <div className="flex p-8 text-black">
//       {/* Left Side - Reservation Details */}
//       <div className="w-1/2 bg-gray-100 p-6 rounded-lg shadow-md">
//         <h2 className="text-xl font-bold mb-4">Reservation Details</h2>
//         <p>
//           <strong>Room Type:</strong> {reservation.roomTypeName}
//         </p>
//         <p>
//           <strong>Room Number:</strong> {reservation.roomNumber}
//         </p>
//         <p>
//           <strong>Check-in:</strong> {reservation.checkIn}
//         </p>
//         <p>
//           <strong>Check-out:</strong> {reservation.checkOut}
//         </p>
//         <p>
//           <strong>Total Price:</strong> Rp {reservation.totalPrice}
//         </p>
//       </div>

//       {/* Right Side - Guest Info Form */}
//       <div className="w-1/2 p-6">
//         <h2 className="text-xl font-bold mb-4">Guest Information</h2>
//         <form onSubmit={handleSubmit} className="space-y-4">
//           <input type="text" name="idCardNumber" placeholder="ID Card Number" value={guest.idCardNumber} onChange={handleInputChange} required className="border p-2 w-full" />
//           <input type="text" name="name" placeholder="Full Name" value={guest.name} onChange={handleInputChange} required className="border p-2 w-full" />
//           <input type="email" name="email" placeholder="Email" value={guest.email} onChange={handleInputChange} required className="border p-2 w-full" />
//           <input type="text" name="phone" placeholder="Phone Number" value={guest.phone} onChange={handleInputChange} required className="border p-2 w-full" />
//           <input type="text" name="address" placeholder="Address" value={guest.address} onChange={handleInputChange} required className="border p-2 w-full" />
//           <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded-md w-full">
//             Confirm
//           </button>
//           <button type="button" onClick={handleCancel} className="bg-red-500 text-white px-4 py-2 rounded-md w-full">
//             Cancel
//           </button>
//         </form>
//       </div>
//     </div>
//   );
// }

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchWithAuth } from "@/utils/api"; // Pakai helper fetch

export default function PaymentPage() {
  const router = useRouter();

  // 🔹 Ambil reservationData dari sessionStorage
  const storedReservation = typeof window !== "undefined" ? sessionStorage.getItem("reservationData") : null;
  const initialReservation = storedReservation ? JSON.parse(storedReservation) : null;

  const [reservation, setReservation] = useState(initialReservation);
  const [notes, setNotes] = useState(""); // 🔹 State untuk menyimpan notes
  const [guest, setGuest] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    idCardNumber: "",
  });

  // 🔹 Handle perubahan input form guest
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setGuest((prev) => ({ ...prev, [name]: value }));
  };

  // 🔹 Handle perubahan input notes
  const handleNotesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNotes(e.target.value);
  };

  // 🔹 Cek guest berdasarkan ID Card Number (Auto-Fill jika ditemukan)
  useEffect(() => {
    const fetchGuest = async () => {
      if (guest.idCardNumber.length >= 5) {
        try {
          const response = await fetchWithAuth(`http://localhost:5000/api/guests/find/${guest.idCardNumber}`);

          if (!response.ok) {
            throw new Error("Guest not found");
          }

          const data = await response.json();
          setGuest(data); // Isi otomatis jika ditemukan
        } catch (error) {
          console.log("Guest not found, continue manual input.");
        }
      }
    };

    fetchGuest();
  }, [guest.idCardNumber]);

  // 🔹 Handle Submit Form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // 🔹 Update reservationData dengan notes baru
    const updatedReservation = { ...reservation, notes };
    sessionStorage.setItem("reservationData", JSON.stringify(updatedReservation));
    sessionStorage.setItem("guestData", JSON.stringify(guest));

    router.push("/dashboard/booking/new/confirm");
  };

  const handleCancel = () => {
    sessionStorage.removeItem("reservationData");
    sessionStorage.removeItem("guestData");
    router.push("/dashboard/booking");
  };

  if (!reservation) return <p>Data reservasi tidak ditemukan!</p>;

  return (
    <div className="flex p-8 text-black">
      {/* Left Side - Reservation Details */}
      <div className="w-1/2 bg-gray-100 p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-bold mb-4">Reservation Details</h2>
        <p>
          <strong>Room Type:</strong> {reservation.roomTypeName}
        </p>
        <p>
          <strong>Room Number:</strong> {reservation.roomNumber}
        </p>
        <p>
          <strong>Check-in:</strong> {reservation.checkIn}
        </p>
        <p>
          <strong>Check-out:</strong> {reservation.checkOut}
        </p>
        <p>
          <strong>Total Price:</strong> Rp {reservation.totalPrice}
        </p>
      </div>

      {/* Right Side - Guest Info Form */}
      <div className="w-1/2 p-6">
        <h2 className="text-xl font-bold mb-4">Guest Information</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="text" name="idCardNumber" placeholder="ID Card Number" value={guest.idCardNumber} onChange={handleInputChange} required className="border p-2 w-full" />
          <input type="text" name="name" placeholder="Full Name" value={guest.name} onChange={handleInputChange} required className="border p-2 w-full" />
          <input type="email" name="email" placeholder="Email" value={guest.email} onChange={handleInputChange} required className="border p-2 w-full" />
          <input type="text" name="phone" placeholder="Phone Number" value={guest.phone} onChange={handleInputChange} required className="border p-2 w-full" />
          <input type="text" name="address" placeholder="Address" value={guest.address} onChange={handleInputChange} required className="border p-2 w-full" />

          {/* 🔹 Input Notes */}
          <input type="text" name="notes" placeholder="Notes (Optional)" value={notes} onChange={handleNotesChange} className="border p-2 w-full" />

          <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded-md w-full">
            Confirm
          </button>
          <button type="button" onClick={handleCancel} className="bg-red-500 text-white px-4 py-2 rounded-md w-full">
            Cancel
          </button>
        </form>
      </div>
    </div>
  );
}
