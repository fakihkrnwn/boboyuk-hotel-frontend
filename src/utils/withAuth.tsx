import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function withAuth(Component: any, roleRequired?: string) {
  return function AuthenticatedComponent(props: any) {
    const { data: session, status } = useSession();
    const router = useRouter();

    useEffect(() => {
      if (status === "loading") return; // Tunggu session selesai
      if (status === "unauthenticated") {
        router.push("/auth/login");
      } else if (roleRequired && session?.user.role !== roleRequired) {
        router.push("/"); // Redirect ke home kalau role tidak cocok
      }
    }, [session, status, router]);

    if (status === "loading") return <p>Loading...</p>;

    return <Component {...props} />;
  };
}
