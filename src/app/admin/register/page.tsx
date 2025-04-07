"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { fetchWithAuth } from "@/utils/api";

export default function RegisterPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ⛔️ Redirect jika tidak login
  useEffect(() => {
    if (status === "loading") return; // Tunggu session siap

    if (!session) {
      router.replace("/admin/login"); // Redirect ke login jika tidak login
    }
  }, [session, status, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (password.length < 6) {
      setError("Password harus minimal 6 karakter.");
      return;
    }

    try {
      const res = await fetchWithAuth(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/register`, {
        method: "POST",
        body: JSON.stringify({ username, name, password }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Registrasi gagal");

      setSuccess("Registrasi berhasil! Silakan login.");
    } catch (error: any) {
      setError(error.message);
    }
  };

  // ❌ Jangan render form kalau belum login
  if (!session) return null;

  return (
    <div className="flex min-h-screen items-center justify-center flex-col">
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow-md w-80">
        <h2 className="text-lg text-black font-bold mb-4">Register</h2>
        {error && <p className="text-red-500 text-sm">{error}</p>}
        {success && <p className="text-green-500 text-sm">{success}</p>}
        <input type="text" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} className="w-full text-gray-500 p-2 mb-2 border rounded" required />
        <input type="text" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} className="w-full text-gray-500 p-2 mb-2 border rounded" required />
        <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full text-gray-500 p-2 mb-2 border rounded" required />
        <button type="submit" className="w-full bg-blue-500 text-white p-2 rounded">
          Register
        </button>
      </form>

      {/* Tombol Back */}
      <button onClick={() => router.push("/dashboard")} className="mt-4 px-4 py-2 bg-gray-700 text-white rounded hover:bg-gray-800 transition">
        Back to Dashboard
      </button>
    </div>
  );
}
