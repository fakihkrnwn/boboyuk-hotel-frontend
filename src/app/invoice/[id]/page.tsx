"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

interface InvoiceData {
  id: string;
  checkIn: string;
  checkOut: string;
  status: string;
  guest: { name: string; email: string };
  room: { roomNumber: number; roomType: { type: string; price: number } };
  payment: { amount: number; paymentMethod: string; status: string };
}

export default function InvoicePage() {
  const { id } = useParams();
  const [invoice, setInvoice] = useState<InvoiceData | null>(null);

  useEffect(() => {
    if (!id) return;
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/reservations/${id}/invoice`)
      .then((res) => res.json())
      .then((data) => setInvoice(data))
      .catch((err) => console.error("Error fetching invoice:", err));
  }, [id]);

  if (!invoice) return <p>Loading...</p>;

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white shadow-md rounded-md">
      <h2 className="text-2xl font-semibold mb-4">Invoice #{invoice.id}</h2>
      <p>
        <strong>Guest:</strong> {invoice.guest.name} ({invoice.guest.email})
      </p>
      <p>
        <strong>Room:</strong> {invoice.room.roomNumber} ({invoice.room.roomType.type})
      </p>
      <p>
        <strong>Check-In:</strong> {new Date(invoice.checkIn).toLocaleDateString()}
      </p>
      <p>
        <strong>Check-Out:</strong> {new Date(invoice.checkOut).toLocaleDateString()}
      </p>
      <p>
        <strong>Total:</strong> ${invoice.payment.amount}
      </p>
      <p>
        <strong>Payment Method:</strong> {invoice.payment.paymentMethod}
      </p>
      <p>
        <strong>Status:</strong> {invoice.payment.status}
      </p>
    </div>
  );
}
