"use client";

import { useEffect, useState, useRef } from "react";
import { fetchWithAuth } from "@/utils/api";
import dynamic from "next/dynamic";
import Chart from "chart.js/auto";

const DashboardPage = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<Chart | null>(null);

  const [stats, setStats] = useState({
    occupiedRooms: 0,
    availableRooms: 0,
    totalRooms: 0,
    activeReservations: 0,
  });
  const [checkIns, setCheckIns] = useState([]);
  const [guestStats, setGuestStats] = useState({});
  const [roomsNeedClean, setRoomsNeedClean] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [roomsRes, reservationsRes, checkInsRes, guestStatsRes] = await Promise.all([
          fetchWithAuth("http://localhost:5000/api/rooms"),
          fetchWithAuth("http://localhost:5000/api/reservations"),
          fetchWithAuth("http://localhost:5000/api/reservations/checkin-today"),
          fetchWithAuth("http://localhost:5000/api/reservations/guest-stats"),
        ]);

        if (!roomsRes.ok || !reservationsRes.ok || !checkInsRes.ok || !guestStatsRes.ok) {
          throw new Error("Failed to fetch one or more resources");
        }

        const roomsData = await roomsRes.json();
        const reservationsData = await reservationsRes.json();
        const checkInsData = await checkInsRes.json();
        const guestStatsData = await guestStatsRes.json();

        const occupiedRooms = roomsData.filter((room) => room.status === "OCCUPIED").length;
        const availableRooms = roomsData.filter((room) => room.status === "AVAILABLE").length;
        const activeReservations = reservationsData.filter((resv) => ["OPEN", "CHECKED_IN"].includes(resv.status)).length;

        const needCleanRooms = roomsData.filter((room) => room.status === "NEED_CLEAN");

        setStats({
          occupiedRooms,
          availableRooms,
          totalRooms: roomsData.length,
          activeReservations,
        });

        setCheckIns(checkInsData);
        setGuestStats(guestStatsData);
        setRoomsNeedClean(needCleanRooms);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData();
  }, []);
  useEffect(() => {
    if (guestStats && Object.keys(guestStats).length > 0) {
      renderChart(guestStats);
    }
  }, [guestStats]);

  const renderChart = (data: any) => {
    const canvas = canvasRef.current;
    if (!canvas) {
      console.error("Canvas element not found");
      return;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      console.error("Failed to get 2D context");
      return;
    }

    if (chartRef.current) {
      chartRef.current.destroy();
    }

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
          <canvas id="guestChart" ref={canvasRef}></canvas>
        </div>
      </div>
      <div className="mt-6">
        <h2 className="text-lg font-semibold mb-2">Kamar Perlu Dibersihkan</h2>
        <table className="w-full border">
          <thead>
            <tr className="bg-gray-100">
              <th className="border px-2 py-1">No</th>
              <th className="border px-2 py-1">Nomor Kamar</th>
              <th className="border px-2 py-1">Tipe Kamar</th>
              <th className="border px-2 py-1">Kapasitas</th>
              <th className="border px-2 py-1">Harga / Malam</th>
            </tr>
          </thead>
          <tbody>
            {roomsNeedClean.length > 0 ? (
              roomsNeedClean.map((room, index) => (
                <tr key={room.id}>
                  <td className="border px-2 py-1">{index + 1}</td>
                  <td className="border px-2 py-1">{room.roomNumber}</td>
                  <td className="border px-2 py-1">{room.roomType?.type}</td>
                  <td className="border px-2 py-1">{room.roomType?.capacity}</td>
                  <td className="border px-2 py-1">Rp {room.roomType?.price.toLocaleString()}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="border px-2 py-2 text-center text-gray-500">
                  Tidak ada kamar yang perlu dibersihkan.
                </td>
              </tr>
            )}
          </tbody>
        </table>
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
