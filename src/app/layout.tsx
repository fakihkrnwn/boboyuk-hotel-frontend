// "use client"

// import { SessionProvider } from "next-auth/react";
// import type { AppProps } from "next/app";
// import "./globals.css";

// export default function RootLayout({
//   children,
//   session,
// }: {
//   children: React.ReactNode;
//   session: any;
// }) {
//   return (
//     <html lang="en">
//       <body>
//         <SessionProvider session={session}>{children}</SessionProvider>
//       </body>
//     </html>
//   );
// }

import "./globals.css";
import { ReactNode } from "react";
import SessionProvider from "@/components/SessionProvider"; // custom wrapper pakai useSession

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  );
}
