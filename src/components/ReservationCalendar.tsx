import { useState, useEffect } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import { fetchWithAuth } from "@/utils/api";

interface Reservation {
  id: string;
  room: { roomNumber: string; roomType: string };
  status: string;
  checkIn: string;
  checkOut: string;
  guestName: string;
}

const ReservationCalendar = () => {
  const [events, setEvents] = useState<any[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<any[]>([]);
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState("");
  const [roomTypeFilter, setRoomTypeFilter] = useState("");
  const [roomTypes, setRoomTypes] = useState<string[]>([]); // Menyimpan daftar tipe kamar

  // Fetch daftar reservasi
  useEffect(() => {
    fetchWithAuth("http://localhost:8080/api/reservations")
      .then((res) => res.json())
      .then((data) => {
        const formattedEvents = data.map((reservation: Reservation) => {
          let color = "gray";

          switch (reservation.status) {
            case "PENDING":
              color = "yellow";
              break;
            case "CHECKED_IN":
              color = "green";
              break;
            case "CHECKED_OUT":
              color = "blue";
              break;
            case "CANCELLED":
              color = "red";
              break;
          }

          return {
            id: reservation.id,
            title: `Room ${reservation.room.roomNumber} - ${reservation.status}`,
            start: reservation.checkIn,
            end: reservation.checkOut,
            backgroundColor: color,
            borderColor: "black",
            extendedProps: reservation,
          };
        });

        setEvents(formattedEvents);
        setFilteredEvents(formattedEvents);
      });
  }, []);

  // Fetch daftar tipe kamar dari backend
  useEffect(() => {
    fetchWithAuth("http://localhost:8080/api/room-types")
      .then((res) => res.json())
      .then((data) => {
        // Ambil hanya nama tipe kamar (type) dan hilangkan duplikasi
        const uniqueRoomTypes = Array.from(new Set(data.map((room: any) => room.type)));
        setRoomTypes(uniqueRoomTypes);
      })
      .catch((error) => console.error("Error fetching room types:", error));
  }, []);

  // Filter event saat status atau tipe kamar berubah
  useEffect(() => {
    const filtered = events.filter((event) => {
      return (statusFilter === "" || event.extendedProps.status === statusFilter) && (roomTypeFilter === "" || event.extendedProps.room.roomType.type === roomTypeFilter);
    });

    setFilteredEvents(filtered);
  }, [statusFilter, roomTypeFilter, events]);

  const handleEventClick = (clickInfo: any) => {
    setSelectedReservation(clickInfo.event.extendedProps);
    setIsModalOpen(true);
  };

  return (
    <div className="relative p-4">
      <h2 className="text-xl font-bold mb-4">Kalender Reservasi</h2>

      {/* Filter */}
      <div className="mb-4 flex gap-4">
        {/* Filter Status */}
        <select className="border p-2 rounded" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">Semua Status</option>
          <option value="PENDING">Pending</option>
          <option value="CHECKED_IN">Checked-In</option>
          <option value="CHECKED_OUT">Checked-Out</option>
          <option value="CANCELLED">Cancelled</option>
        </select>

        {/* Filter Tipe Kamar (Dinamis) */}
        <select className="border p-2 rounded" value={roomTypeFilter} onChange={(e) => setRoomTypeFilter(e.target.value)}>
          <option value="">Semua Tipe Kamar</option>
          {roomTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>

      {/* Tambahkan class conditional untuk blur */}
      <div className={isModalOpen ? "blur-sm pointer-events-none" : ""}>
        <FullCalendar
          plugins={[dayGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          events={filteredEvents} // Menggunakan event yang sudah difilter
          eventClick={handleEventClick}
        />
      </div>

      {/* Modal Detail Reservasi */}
      {isModalOpen && selectedReservation && (
        <div className="fixed inset-0 flex items-center justify-center backdrop-blur-md bg-black/30 z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-96">
            <h3 className="text-lg font-bold mb-2">Detail Reservasi</h3>
            <p>
              <strong>Nama Tamu:</strong> {selectedReservation.guestName}
            </p>
            <p>
              <strong>Nomor Kamar:</strong> {selectedReservation.room.roomNumber}
            </p>
            <p>
              <strong>Tipe Kamar:</strong> {selectedReservation.room.roomType.type}
            </p>
            <p>
              <strong>Status:</strong> {selectedReservation.status}
            </p>
            <p>
              <strong>Check-in:</strong> {selectedReservation.checkIn}
            </p>
            <p>
              <strong>Check-out:</strong> {selectedReservation.checkOut}
            </p>
            <button onClick={() => setIsModalOpen(false)} className="mt-4 px-4 py-2 bg-gray-600 text-white rounded">
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReservationCalendar;
