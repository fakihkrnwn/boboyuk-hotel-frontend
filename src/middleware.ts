// import { NextResponse } from "next/server";
// import type { NextRequest } from "next/server";
// import { getToken } from "next-auth/jwt";

// export async function middleware(req: NextRequest) {
//   const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

//   const isAuthPage = req.nextUrl.pathname.startsWith("/auth/login");
//   const isDashboard = req.nextUrl.pathname.startsWith("/dashboard");

//   if (!token && !isAuthPage) {
//     return NextResponse.redirect(new URL("/auth/login", req.url));
//   }

//   if (isDashboard && token?.role !== "ADMIN") {
//     return NextResponse.redirect(new URL("/", req.url));
//   }

//   return NextResponse.next();
// }

// export const config = {
//   matcher: ["/", "/dashboard/:path*"], // Middleware aktif di homepage & dashboard
// };

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

export async function middleware(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

  const isAuthPage = req.nextUrl.pathname.startsWith("/auth/login");
  const isRegisterPage = req.nextUrl.pathname.startsWith("/auth/register");
  const isDashboard = req.nextUrl.pathname.startsWith("/dashboard");

  // ✅ Izinkan akses ke halaman landing (`/`) tanpa login
  if (!token && req.nextUrl.pathname === "/") {
    return NextResponse.next();
  }

  // ✅ Proteksi halaman dashboard hanya untuk admin
  if (isDashboard && token?.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/", req.url));
  }

  // ✅ Hanya admin yang boleh mengakses halaman register
  if (isRegisterPage && (!token || token.role !== "ADMIN")) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  // ✅ Redirect user yang belum login ke halaman login (kecuali `/` dan `/auth/login`)
  if (!token && !isAuthPage) {
    return NextResponse.redirect(new URL("/auth/login", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/auth/register"],
};
