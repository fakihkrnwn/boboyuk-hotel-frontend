import NextAuth, { DefaultSession, DefaultUser, JWT } from "next-auth";

declare module "next-auth" {
  interface User extends DefaultUser {
    id: string; // Tetap ada untuk menghindari error, gunakan username sebagai id
    username: string;
    role: string;
    token: string;
  }

  interface Session extends DefaultSession {
    user: {
      id: string; // Gunakan username sebagai id
      username: string;
      role: string;
    };
    accessToken: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string; // Gunakan username sebagai id
    username: string;
    role: string;
    accessToken: string;
  }
}
