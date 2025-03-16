"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FaHome, FaClipboardList, FaBed, FaUsers, FaChartBar } from "react-icons/fa";

const Sidebar = () => {
  const pathname = usePathname();

  const menuItems = [
    { name: "Dashboard", path: "/dashboard", icon: <FaHome /> },
    { name: "Booking", path: "/dashboard/booking", icon: <FaClipboardList /> },
    { name: "Guest In-House", path: "/dashboard/guest-in-house", icon: <FaUsers /> },
    { name: "Room Management", path: "/dashboard/rooms", icon: <FaBed /> },
    { name: "Guest History", path: "/dashboard/guest-history", icon: <FaUsers /> },
    { name: "Report", path: "/dashboard/report", icon: <FaChartBar /> },
  ];

  return (
    <div className="w-64 h-screen bg-gray-900 text-white p-5 flex flex-col border-r border-gray-700">
      <h2 className="text-lg font-bold mb-6">Hotel Admin</h2>
      <nav className="flex flex-col space-y-4">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            href={item.path}
            className={`flex items-center gap-3 p-2 rounded-md transition-all ${
              pathname === item.path ? "bg-gray-700" : "hover:bg-gray-800"
            }`}
          >
            {item.icon}
            <span>{item.name}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
};

export default Sidebar;
