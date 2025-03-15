"use client";
import withAuth from "@/utils/withAuth";
import { useSession, signOut } from "next-auth/react";


function HomePage() {
  return <div>Selamat datang di sistem manajemen hotel!
    <button onClick={() => signOut()} className="bg-red-500 text-white px-4 py-2 rounded">
            Logout
          </button>
  </div>;
}

export default withAuth(HomePage); // Hanya user yang login yang bisa mengakses
