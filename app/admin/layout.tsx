// app/(admin)/admin/layout.tsx или app/admin/layout.tsx
import { Nav, NavLink } from "@/components/Nav";
import AdminLogoutButton from "@/components/AdminLogoutButton";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  // Защита уже на уровне middleware, но добавим страховку
  if (!session?.user?.email) {
    redirect("/login");
  }

  // Проверяем, что пользователь жив в БД и всё ещё админ
  const user = await prisma.user.findFirst({
    where: { email: session.user.email, deletedAt: null },
    select: { role: true },
  });

  if (!user) {
    // Пользователь удалён или не существует
    redirect("/login");
  }

  if (user.role !== "ADMIN") {
    redirect("/");
  }

  return (
    <>
      <Nav>
        <div className="flex flex-wrap items-center">
          <NavLink href="/admin">Панель</NavLink>
          <NavLink href="/admin/products">Товары</NavLink>
          <NavLink href="/admin/collections">Коллекции</NavLink>
          <NavLink href="/admin/categories">Категории</NavLink>
          <NavLink href="/admin/subcategories">Подкатегории</NavLink>
          <NavLink href="/admin/posts">Посты</NavLink>
          <NavLink href="/admin/users">Пользователи</NavLink>
          <NavLink href="/">На сайт</NavLink>
        </div>

        <AdminLogoutButton />
      </Nav>

      <div className="container my-6">{children}</div>
    </>
  );
}
