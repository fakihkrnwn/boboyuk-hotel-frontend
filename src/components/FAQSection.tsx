"use client";

import { useState } from "react";
import { FaChevronDown, FaWhatsapp } from "react-icons/fa";

const faqData = [
  {
    question: "Bagaimana cara memesan layanan kamar?",
    answer: "Anda bisa menghubungi layanan kamar melalui WhatsApp dengan menekan tombol 'Pesan Sekarang' di bawah.",
    service: "Saya ingin memesan layanan kamar.",
  },
  {
    question: "Apa saja layanan kamar yang tersedia?",
    answer: "Kami menyediakan layanan seperti pemesanan makanan, pembersihan kamar, dan laundry.",
    service: "Saya ingin memesan layanan kamar.",
  },
  {
    question: "Apakah layanan kamar tersedia 24 jam?",
    answer: "Ya, layanan kamar tersedia selama 24 jam untuk kenyamanan Anda.",
    service: "Saya ingin menghubungi layanan kamar.",
  },
  {
    question: "Bagaimana cara memesan makanan ke kamar?",
    answer: "Anda bisa memesan makanan dengan menghubungi layanan kamar melalui WhatsApp.",
    service: "Saya ingin memesan makanan ke kamar.",
  },
  {
    question: "Apakah ada layanan laundry di hotel?",
    answer: "Ya, kami menyediakan layanan laundry. Anda bisa menghubungi layanan kamar untuk informasi lebih lanjut.",
    service: "Saya ingin menggunakan layanan laundry.",
  },
  {
    question: "Bagaimana jika saya membutuhkan tambahan handuk atau perlengkapan mandi?",
    answer: "Silakan hubungi layanan kamar melalui WhatsApp, dan staf kami akan mengantarkan ke kamar Anda.",
    service: "Saya ingin meminta tambahan handuk atau perlengkapan mandi.",
  },
  {
    question: "Bisakah saya meminta layanan pembersihan kamar tambahan?",
    answer: "Ya, Anda bisa meminta pembersihan kamar tambahan kapan saja dengan menghubungi layanan kamar.",
    service: "Saya ingin memesan layanan pembersihan kamar tambahan.",
  },
];

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const whatsappNumber = "6285211112222"; // Ganti dengan nomor WhatsApp hotel

  return (
    <div className="mt-12 w-full max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-center mb-6">FAQ - Permintaan Layanan Kamar</h2>
      <div className="space-y-4">
        {faqData.map((item, index) => (
          <div key={index} className="border rounded-lg p-4 bg-white shadow-md">
            <button className="flex justify-between w-full text-left text-lg font-semibold" onClick={() => setOpenIndex(openIndex === index ? null : index)}>
              {item.question}
              <FaChevronDown className={`transition-transform ${openIndex === index ? "rotate-180" : ""}`} />
            </button>
            {openIndex === index && (
              <div className="mt-2 text-gray-600">
                <p>{item.answer}</p>
                <a
                  href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(item.service)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition"
                >
                  <FaWhatsapp />
                  Pesan Sekarang
                </a>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
