// app/register/page.tsx
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import RegisterClient from "./_components/RegisterClient";

export const metadata = {
  title: "Регистрация — VEYLA",
};

export default async function RegisterPage() {
  const session = await getServerSession(authOptions);

  if (session?.user) {
    redirect(session.user.role === "ADMIN" ? "/admin" : "/profile");
  }

  return <RegisterClient />;
}
