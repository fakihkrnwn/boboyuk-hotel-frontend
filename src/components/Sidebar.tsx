"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { FaHome, FaClipboardList, FaBed, FaUsers, FaChartBar, FaSignOutAlt, FaUserPlus } from "react-icons/fa"; // ✅ Import ikon FaUserPlus

const Sidebar = () => {
  const pathname = usePathname();

  const menuItems = [
    { name: "Dashboard", path: "/dashboard", icon: <FaHome /> },
    { name: "Booking", path: "/dashboard/booking", icon: <FaClipboardList /> },
    { name: "Guest In-House", path: "/dashboard/guest-in-house", icon: <FaUsers /> },
    { name: "Room Management", path: "/dashboard/rooms", icon: <FaBed /> },
    { name: "Guest History", path: "/dashboard/guest-history", icon: <FaUsers /> },
    { name: "Report", path: "/dashboard/report", icon: <FaChartBar /> },
    { name: "Payment", path: "/dashboard/report/payment", icon: <FaChartBar /> },
  ];

  return (
    <div className="w-64 h-screen bg-gray-900 text-white p-5 flex flex-col border-r border-gray-700">
      <h2 className="text-lg font-bold mb-6">Hotel Admin</h2>

      {/* ✅ Navigation Menu */}
      <nav className="flex flex-col space-y-4 flex-grow">
        {menuItems.map((item) => (
          <Link key={item.path} href={item.path} className={`flex items-center gap-3 p-2 rounded-md transition-all ${pathname === item.path ? "bg-gray-700" : "hover:bg-gray-800"}`}>
            {item.icon}
            <span>{item.name}</span>
          </Link>
        ))}
      </nav>

      {/* ✅ Button Register (Navigasi ke /auth/register) */}
      <Link href="/admin/register" className="flex items-center gap-3 p-2 text-green-400 hover:bg-gray-800 rounded-md transition-all">
        <FaUserPlus />
        <span>Register</span>
      </Link>

      {/* ✅ Logout Button */}
      <button onClick={() => signOut()} className="flex items-center gap-3 p-2 mt-4 text-red-400 hover:bg-gray-800 rounded-md transition-all">
        <FaSignOutAlt />
        <span>Logout</span>
      </button>
    </div>
  );
};

export default Sidebar;
