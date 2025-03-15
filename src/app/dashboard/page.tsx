"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "loading") return; // Tunggu session selesai
    if (status === "unauthenticated") {
      router.push("/auth/login");
    } else if (session && session.user.role !== "ADMIN") {
      router.push("/");
    }
  }, [session, status, router]);
  

  if (status === "loading") return <p>Loading...</p>;

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-800 text-white p-6">
        <h2 className="text-lg font-bold mb-4">Admin Dashboard</h2>
        <ul>
          <li className="mb-2">
            <a href="/dashboard" className="block p-2 hover:bg-gray-700">Dashboard</a>
          </li>
          <li className="mb-2">
            <a href="/dashboard/booking" className="block p-2 hover:bg-gray-700">Booking</a>
          </li>
          <li className="mb-2">
            <a href="/dashboard/guests" className="block p-2 hover:bg-gray-700">Guest In-House</a>
          </li>
        </ul>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6">
        <div className="flex justify-between items-center">
          <h1 className="text-xl font-bold">Welcome, {session?.user.username}!</h1>
          <button onClick={() => signOut()} className="bg-red-500 text-white px-4 py-2 rounded">
            Logout
          </button>
        </div>
        <p className="mt-2">Role: {session?.user.role}</p>

        {/* Konten Dashboard */}
        <div className="mt-6 grid grid-cols-3 gap-4">
          <div className="bg-blue-500 text-white p-4 rounded">
            <h2 className="text-lg font-bold">Total Bookings</h2>
            <p>120</p>
          </div>
          <div className="bg-green-500 text-white p-4 rounded">
            <h2 className="text-lg font-bold">Available Rooms</h2>
            <p>15</p>
          </div>
          <div className="bg-yellow-500 text-white p-4 rounded">
            <h2 className="text-lg font-bold">Pending Payments</h2>
            <p>5</p>
          </div>
        </div>
      </main>
    </div>
  );
}
