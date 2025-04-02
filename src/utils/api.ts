import { getSession } from "next-auth/react";

export const fetchWithAuth = async (url: string, options: RequestInit = {}) => {
  const session = await getSession(); // Ambil token dari session
  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${session?.accessToken}`, // Tambahkan token otomatis
    ...options.headers, // Gabungkan dengan headers lain jika ada
  };

  return fetch(url, { ...options, headers });
};
