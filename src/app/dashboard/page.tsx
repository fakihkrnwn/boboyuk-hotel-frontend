"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import dynamic from "next/dynamic";
import Chart from "chart.js/auto";

const DashboardPage = () => {
  const [stats, setStats] = useState({
    occupiedRooms: 0,
    availableRooms: 0,
    totalRooms: 0,
    activeReservations: 0,
  });
  const [checkIns, setCheckIns] = useState([]);
  const [guestStats, setGuestStats] = useState({});
  const chartRef = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [roomsRes, reservationsRes, checkInsRes, guestStatsRes] = await Promise.all([
          axios.get("http://localhost:5000/api/rooms"),
          axios.get("http://localhost:5000/api/reservations"),
          axios.get("http://localhost:5000/api/reservations/checkin-today"),
          axios.get("http://localhost:5000/api/reservations/guest-stats"),
        ]);

        const occupiedRooms = roomsRes.data.filter((room) => room.status === "OCCUPIED").length;
        const availableRooms = roomsRes.data.filter((room) => room.status === "AVAILABLE").length;
        const activeReservations = reservationsRes.data.filter((resv) => ["OPEN", "CHECKED_IN"].includes(resv.status)).length;

        setStats({
          occupiedRooms,
          availableRooms,
          totalRooms: roomsRes.data.length,
          activeReservations,
        });

        setCheckIns(checkInsRes.data);
        setGuestStats(guestStatsRes.data);

        renderChart(guestStatsRes.data);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData();
  }, []);

  const renderChart = (data) => {
    if (chartRef.current) {
      chartRef.current.destroy(); // Hapus chart lama sebelum membuat yang baru
    }
    const ctx = document.getElementById("guestChart");
    chartRef.current = new Chart(ctx, {
      type: "line",
      data: {
        labels: Object.keys(data),
        datasets: [
          {
            label: "Jumlah Tamu",
            data: Object.values(data),
            borderColor: "#4CAF50",
            backgroundColor: "rgba(76, 175, 80, 0.2)",
            fill: true,
          },
        ],
      },
    });
  };

  if (!stats.totalRooms) return <p>Loading...</p>;

  return (
    <div className="p-6 text-black">
      <h1 className="text-2xl font-semibold">Dashboard</h1>

      <div className="grid grid-cols-4 gap-4 mt-6">
        <Card title="Kamar Terisi" value={stats.occupiedRooms} color="bg-red-500" />
        <Card title="Kamar Tersedia" value={stats.availableRooms} color="bg-green-500" />
        <Card title="Reservasi Aktif" value={stats.activeReservations} color="bg-yellow-500" />
        <Card title="Total Kamar" value={stats.totalRooms} color="bg-blue-500" />
      </div>

      <div className="grid grid-cols-2 gap-6 mt-6">
        <div>
          <h2 className="text-lg font-semibold mb-2">Check-in Hari Ini</h2>
          <table className="w-full border">
            <thead>
              <tr className="bg-gray-100">
                <th className="border px-2 py-1">No</th>
                <th className="border px-2 py-1">Guest</th>
                <th className="border px-2 py-1">Check-in</th>
                <th className="border px-2 py-1">Check-out</th>
                <th className="border px-2 py-1">Status</th>
              </tr>
            </thead>
            <tbody>
              {checkIns.map((res, index) => (
                <tr key={res.id}>
                  <td className="border px-2 py-1">{index + 1}</td>
                  <td className="border px-2 py-1">{res.guest.name}</td>
                  <td className="border px-2 py-1">{new Date(res.checkIn).toLocaleDateString()}</td>
                  <td className="border px-2 py-1">{new Date(res.checkOut).toLocaleDateString()}</td>
                  <td className="border px-2 py-1">{res.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div>
          <h2 className="text-lg font-semibold mb-2">Jumlah Tamu 7 Hari Terakhir</h2>
          <canvas id="guestChart"></canvas>
        </div>
      </div>
    </div>
  );
};

const Card = ({ title, value, color }) => (
  <div className={`${color} text-white p-4 rounded`}>
    <h2 className="text-lg font-bold">{title}</h2>
    <p>{value}</p>
  </div>
);

export default DashboardPage;
