import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

const handler = NextAuth({
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/auth/login`;

        const res = await fetch(apiUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: credentials?.username,
            password: credentials?.password,
          }),
        });

        const text = await res.text();
        try {
          const user = JSON.parse(text);
          if (!res.ok || !user.token) {
            throw new Error("Invalid credentials");
          }

          return {
            id: user.username, // Menggunakan username sebagai ID
            username: user.username,
            role: user.role,
            token: user.token,
          };
        } catch (error) {
          console.error("Login Error:", error);
          throw new Error("Invalid response from server");
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.username; // Gunakan username sebagai ID
        token.username = user.username;
        token.role = user.role;
        token.accessToken = user.token;
      }
      return token;
    },
    async session({ session, token }) {
      session.user = {
        id: token.id as string,
        username: token.username as string,
        role: token.role as string,
      };
      session.accessToken = token.accessToken as string;
      return session;
    },
  },
  pages: {
    signIn: "/auth/login", // Redirect ke halaman login jika belum login
  },
  secret: process.env.NEXTAUTH_SECRET,
  session: {
    strategy: "jwt", // Gunakan JWT untuk sesi
  },
});

export { handler as GET, handler as POST };
