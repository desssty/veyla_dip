// app/login/page.tsx
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import LoginClient from "./_components/LoginClient";

export const metadata = {
  title: "Вход — VEYLA",
};

export default async function LoginPage() {
  const session = await getServerSession(authOptions);

  if (session?.user) {
    redirect(session.user.role === "ADMIN" ? "/admin" : "/profile");
  }

  return <LoginClient />;
}
