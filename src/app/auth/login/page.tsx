"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const result = await signIn("credentials", {
      username,
      password,
      redirect: false,
    });

    if (result?.error) {
      alert("Login failed!");
    } else {
      router.push("/dashboard"); // Arahkan ke halaman dashboard setelah login
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="bg-white p-6 rounded shadow-md w-80">
        <h2 className="text-lg text-black font-bold mb-4">Login</h2>
        <form onSubmit={handleSubmit}>
          <input type="text" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} className="w-full text-gray-500 p-2 mb-2 border rounded" required />
          <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full text-gray-500 p-2 mb-2 border rounded" required />
          <button type="submit" className="w-full bg-blue-500 text-white p-2 rounded">
            Login
          </button>
        </form>

        {/* 🔹 Tombol Kembali ke Home */}
        <button onClick={() => router.push("/")} className="w-full bg-gray-500 text-white p-2 rounded mt-4 hover:bg-gray-600 transition">
          Kembali ke Home
        </button>
      </div>
    </div>
  );
}
