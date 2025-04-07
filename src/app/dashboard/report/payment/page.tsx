"use client";

import { useEffect, useState } from "react";
import { fetchWithAuth } from "@/utils/api";

export default function PaymentReport() {
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const res = await fetchWithAuth(`${process.env.NEXT_PUBLIC_API_URL}/api/payment`, {
          method: "GET",
        });

        if (!res.ok) throw new Error("Gagal mengambil data pembayaran");

        const data = await res.json();
        setPayments(data);
      } catch (error) {
        console.error("Error fetching payments:", error);
      }
    };

    fetchPayments();
  }, []);

  return (
    <div className="p-6 text-black">
      <h1 className="text-2xl font-bold mb-4">Payment Report</h1>

      <table className="min-w-full bg-white border border-gray-300 shadow-md">
        <thead className="bg-gray-100">
          <tr>
            <th className="border px-4 py-2">ID</th>
            <th className="border px-4 py-2">Reservation ID</th>
            <th className="border px-4 py-2">Amount</th>
            <th className="border px-4 py-2">Method</th>
            <th className="border px-4 py-2">Date</th>
            <th className="border px-4 py-2">Status</th>
            <th className="border px-4 py-2">Notes</th>
          </tr>
        </thead>
        <tbody>
          {payments.map((payment) => (
            <tr key={payment.id}>
              <td className="border px-4 py-2">{payment.id}</td>
              <td className="border px-4 py-2">{payment.reservationId}</td>
              <td className="border px-4 py-2">Rp {payment.amount.toLocaleString("id-ID")}</td>
              <td className="border px-4 py-2">{payment.paymentMethod}</td>
              <td className="border px-4 py-2">{new Date(payment.date).toLocaleDateString()}</td>
              <td className="border px-4 py-2">{payment.status}</td>
              <td className="border px-4 py-2">{payment.notes || "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
