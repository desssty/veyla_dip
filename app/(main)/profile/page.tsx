// app/profile/page.tsx
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { getMyFavorites } from "@/actions/user/favorites";
import { getMyPosts } from "@/actions/user/posts";
import ProfileClient from "./_components/ProfileClient";

export const metadata = {
  title: "Мой профиль | VEYLA",
};

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  if (session.user.role === "ADMIN") {
    redirect("/admin");
  }

  const user = session.user;

  const [favoritesResult, postsResult] = await Promise.all([
    getMyFavorites(),
    getMyPosts(),
  ]);

  const favorites = favoritesResult.success ? favoritesResult.data : [];
  const posts = postsResult.success ? postsResult.data : [];

  return (
    <ProfileClient
      user={{
        id: user.id || "",
        name: user.name || "Пользователь",
        email: user.email || "",
        image: user.image || null,
      }}
      favorites={favorites}
      posts={posts}
    />
  );
}
