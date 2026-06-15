// app/(auth)/layout.tsx (или где у вас layout страниц авторизации)
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Navbar from "@/components/Navbar";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (session?.user?.email) {
    // ⚠️ ВАЖНО: проверяем, что юзер РЕАЛЬНО существует в БД
    const user = await prisma.user.findFirst({
      where: { email: session.user.email, deletedAt: null },
      select: { role: true },
    });

    // Если пользователь не найден — НЕ редиректим (пусть войдёт заново)
    if (user) {
      if (user.role === "ADMIN") {
        redirect("/admin");
      }
      redirect("/");
    }
    // Если user === null → сессия "битая", показываем форму логина
  }

  return (
    <>
      <Navbar />
      {children}
    </>
  );
}
