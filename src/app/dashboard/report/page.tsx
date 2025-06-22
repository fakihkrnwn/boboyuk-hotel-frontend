"use client";

import { useState, useEffect } from "react";
import { fetchWithAuth } from "@/utils/api"; // Pastikan import helper fetch
import { format, subMonths } from "date-fns";
import { Line } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, LineElement, PointElement, Title, Tooltip, Legend } from "chart.js";

ChartJS.register(CategoryScale, LinearScale, LineElement, PointElement, Title, Tooltip, Legend);

interface ReportSummary {
  totalReservations: number;
  totalIncome: number;
  occupancyRate: number;
}

interface ReportDetail {
  reservationId: string;
  guestName: string;
  roomType: string;
  totalAmount: number;
  paymentStatus: string;
  reservationDate: string;
}

const ReportsPage = () => {
  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [reportList, setReportList] = useState<ReportDetail[]>([]);
  const [filterType, setFilterType] = useState<"daily" | "monthly">("daily");
  const [selectedDate, setSelectedDate] = useState<string>(format(new Date(), "yyyy-MM-dd"));
  const [selectedMonth, setSelectedMonth] = useState<string>(format(subMonths(new Date(), 1), "yyyy-MM"));

  useEffect(() => {
    fetchSummary();
    fetchReportList();
  }, [filterType, selectedDate, selectedMonth]);

  const fetchSummary = async () => {
    try {
      const queryParam = filterType === "daily" ? `date=${selectedDate}` : `month=${selectedMonth}`;
      const response = await fetchWithAuth(`http://localhost:8080/api/reports/summary?${queryParam}`);

      if (!response.ok) {
        throw new Error("Failed to fetch summary");
      }

      const data = await response.json();
      setSummary(data);
    } catch (error) {
      console.error("Error fetching summary:", error);
    }
  };

  const fetchReportList = async () => {
    try {
      const queryParam = filterType === "daily" ? `date=${selectedDate}` : `month=${selectedMonth}`;
      const response = await fetchWithAuth(`http://localhost:8080/api/reports/list?${queryParam}`);

      if (!response.ok) {
        throw new Error("Failed to fetch report list");
      }

      const data = await response.json();
      setReportList(data);
    } catch (error) {
      console.error("Error fetching report list:", error);
    }
  };

  const lineChartData = {
    labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
    datasets: [
      {
        label: "Income per Minggu",
        data: [1200000, 1500000, 1800000, summary?.totalIncome || 0], // Contoh data
        borderColor: "#36A2EB",
        backgroundColor: "rgba(54, 162, 235, 0.2)",
      },
    ],
  };

  return (
    <div className="p-6 text-black">
      <h1 className="text-2xl font-bold mb-4">Laporan</h1>

      {/* 🔹 Filter Laporan */}
      <div className="flex gap-4 items-center mb-6">
        <select className="p-2 border rounded" value={filterType} onChange={(e) => setFilterType(e.target.value as "daily" | "monthly")}>
          <option value="daily">Harian</option>
          <option value="monthly">Bulanan</option>
        </select>

        {filterType === "daily" ? (
          <input type="date" className="p-2 border rounded" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} />
        ) : (
          <input type="month" className="p-2 border rounded" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} />
        )}
      </div>

      {/* 🔹 Summary Laporan */}
      {summary ? (
        <div className="grid grid-cols-3 gap-6 mb-6">
          <div className="p-4 bg-white shadow-md rounded">
            <h2 className="text-lg font-semibold">Total Reservasi</h2>
            <p className="text-2xl font-bold">{summary.totalReservations}</p>
          </div>
          <div className="p-4 bg-white shadow-md rounded">
            <h2 className="text-lg font-semibold">Total Income</h2>
            <p className="text-2xl font-bold">Rp {summary.totalIncome.toLocaleString()}</p>
          </div>
          <div className="p-4 bg-white shadow-md rounded">
            <h2 className="text-lg font-semibold">Tingkat Hunian</h2>
            <p className="text-2xl font-bold">{summary.occupancyRate}%</p>
          </div>
        </div>
      ) : (
        <p>Loading summary...</p>
      )}

      {/* 🔹 Layout Utama (Tabel & Grafik) */}
      <div className="grid grid-cols-3 gap-6">
        {/* 🔹 Kiri - Tabel Detail Reservasi (70%) */}
        <div className="col-span-2 bg-white shadow-md rounded p-4">
          <h2 className="text-lg font-semibold mb-4">Detail Reservasi</h2>
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-100 border-b">
                <th className="p-2 text-left">Tanggal</th>
                <th className="p-2 text-left">Nama Tamu</th>
                <th className="p-2 text-left">Tipe Kamar</th>
                <th className="p-2 text-left">Total Bayar</th>
                <th className="p-2 text-left">Status</th>
              </tr>
            </thead>
            <tbody>
              {reportList.length > 0 ? (
                reportList.map((report) => (
                  <tr key={report.reservationId} className="border-b">
                    <td className="p-2">{format(new Date(report.reservationDate), "dd/MM/yyyy")}</td>
                    <td className="p-2">{report.guestName}</td>
                    <td className="p-2">{report.roomType}</td>
                    <td className="p-2">Rp {report.totalAmount.toLocaleString()}</td>
                    <td className="p-2">{report.paymentStatus}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="p-2 text-center" colSpan={5}>
                    Tidak ada data
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* 🔹 Kanan - Grafik Pendapatan Bulanan (30%) */}
        <div className="col-span-1">
          <h2 className="text-lg font-semibold mb-2">Grafik Pendapatan Bulanan</h2>
          <div className="bg-white p-4 shadow-md rounded">
            <Line data={lineChartData} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;
