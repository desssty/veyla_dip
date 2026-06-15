// app/profile/_components/ProfileClient.tsx
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { signOut } from "next-auth/react";
import ProductPreviewCard from "@/components/ProductPreviewCard";
import CreatePostModal from "./CreatePostModal";
import { Heart, LogOut, Plus, Trash2 } from "lucide-react";
import { deleteMyPost } from "@/actions/user/posts";

type User = {
  id: string;
  name: string;
  email: string;
  image: string | null;
};

type Props = {
  user: User;
  favorites: any[];
  posts: any[];
};

export default function ProfileClient({ user, favorites, posts }: Props) {
  const [activeTab, setActiveTab] = useState<"favorites" | "posts">(
    "favorites",
  );
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [myPosts, setMyPosts] = useState(posts);

  async function handleDeletePost(postId: string) {
    if (!confirm("Вы уверены?")) return;
    const result = await deleteMyPost(postId);
    if (result.success) {
      setMyPosts(myPosts.filter((p) => p.id !== postId));
    }
  }

  return (
    <main className="pt-20 pb-10 px-4 md:px-10 max-w-6xl mx-auto">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 mb-12">
        <div className="flex items-start gap-6">
          {user.image ? (
            <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden bg-gray-100">
              <Image
                src={user.image}
                alt={user.name}
                fill
                className="object-cover"
              />
            </div>
          ) : (
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gray-200 flex items-center justify-center text-3xl sm:text-4xl font-bold text-gray-400">
              {user.name[0]?.toUpperCase()}
            </div>
          )}

          <div className="space-y-2">
            <h1 className="text-xl sm:text-2xl md:text-3xl uppercase tracking-[0.2em]">
              {user.name}
            </h1>
            <p className="text-xs sm:text-sm opacity-60 break-all">
              {user.email}
            </p>
            <div className="flex gap-4 text-[10px] sm:text-xs uppercase tracking-wider pt-2">
              <span>{favorites.length} избранных</span>
              <span>{myPosts.length} постов</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 w-full md:w-auto">
          <button
            onClick={() => setShowCreatePost(true)}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-black text-white uppercase tracking-wider text-xs hover:opacity-80 transition"
          >
            <Plus size={16} /> Создать пост
          </button>

          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="flex items-center justify-center gap-2 px-6 py-3 border border-black/20 text-black uppercase tracking-wider text-xs hover:bg-black/5 transition"
          >
            <LogOut size={16} /> Выйти
          </button>
        </div>
      </div>

      {/* ТАБЫ */}
      <div className="flex gap-4 sm:gap-8 border-b border-black/10 mb-8 overflow-x-auto">
        <button
          onClick={() => setActiveTab("favorites")}
          className={`pb-3 text-xs sm:text-sm uppercase tracking-[0.2em] transition whitespace-nowrap ${
            activeTab === "favorites"
              ? "border-b-2 border-black opacity-100"
              : "opacity-50 hover:opacity-75"
          }`}
        >
          <span className="flex items-center gap-2">
            <Heart size={16} /> Избранное ({favorites.length})
          </span>
        </button>
        <button
          onClick={() => setActiveTab("posts")}
          className={`pb-3 text-xs sm:text-sm uppercase tracking-[0.2em] transition whitespace-nowrap ${
            activeTab === "posts"
              ? "border-b-2 border-black opacity-100"
              : "opacity-50 hover:opacity-75"
          }`}
        >
          <span className="flex items-center gap-2">
            <Plus size={16} /> Мои посты ({myPosts.length})
          </span>
        </button>
      </div>

      {/* ИЗБРАННОЕ */}
      {activeTab === "favorites" && (
        <div>
          {favorites.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-4">
              {favorites.map((fav: any) => (
                <ProductPreviewCard key={fav.id} product={fav} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <p className="text-sm uppercase tracking-[0.2em] opacity-50">
                У вас ещё нет избранных товаров
              </p>
              <Link
                href="/catalog"
                className="inline-block mt-6 text-xs uppercase tracking-widest border-b pb-1 hover:opacity-60 transition"
              >
                Перейти в каталог
              </Link>
            </div>
          )}
        </div>
      )}

      {/* ПОСТЫ */}
      {activeTab === "posts" && (
        <div>
          {myPosts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {myPosts.map((post: any) => {
                // Берём первое изображение товара
                const productImage = post.product?.images?.[0]?.url ?? null;

                return (
                  <div
                    key={post.id}
                    className="border border-black/10 overflow-hidden hover:border-black/30 transition"
                  >
                    {post.imageUrl && (
                      <div className="relative w-full aspect-[4/5] bg-gray-50">
                        <Image
                          src={post.imageUrl}
                          alt="пост"
                          fill
                          className="object-cover"
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        />
                      </div>
                    )}

                    <div className="p-4 space-y-3">
                      {post.product && (
                        <Link
                          href={`/products/${post.product.id}`}
                          className="flex items-center gap-2 text-xs uppercase tracking-wider opacity-70 hover:opacity-100 transition group"
                        >
                          {productImage && (
                            <div className="relative w-12 h-12 bg-gray-50 flex-shrink-0">
                              <Image
                                src={productImage}
                                alt={post.product.name}
                                fill
                                className="object-cover group-hover:scale-105 transition"
                                sizes="48px"
                              />
                            </div>
                          )}
                          <span className="line-clamp-2">
                            {post.product.name}
                          </span>
                        </Link>
                      )}

                      <div className="flex items-center gap-2 text-xs">
                        <span
                          className={`px-2 py-1 rounded-full uppercase tracking-wider font-medium ${
                            post.status === "APPROVED"
                              ? "bg-green-100 text-green-700"
                              : post.status === "PENDING"
                                ? "bg-yellow-100 text-yellow-700"
                                : "bg-red-100 text-red-700"
                          }`}
                        >
                          {post.status === "APPROVED"
                            ? "Одобрено"
                            : post.status === "PENDING"
                              ? "На проверке"
                              : "Отклонено"}
                        </span>
                      </div>

                      {post.rejectionReason && (
                        <p className="text-xs opacity-60 bg-red-50 p-2 rounded">
                          Причина: {post.rejectionReason}
                        </p>
                      )}

                      <p className="text-xs opacity-50">
                        {new Date(post.createdAt).toLocaleDateString("ru-RU")}
                      </p>

                      <button
                        onClick={() => handleDeletePost(post.id)}
                        className="w-full mt-3 flex items-center justify-center gap-2 py-2 px-3 border border-red-200 text-red-600 text-xs uppercase tracking-wider hover:bg-red-50 transition"
                      >
                        <Trash2 size={14} /> Удалить
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-20">
              <p className="text-sm uppercase tracking-[0.2em] opacity-50">
                У вас ещё нет постов
              </p>
              <button
                onClick={() => setShowCreatePost(true)}
                className="inline-block mt-6 text-xs uppercase tracking-widest border-b pb-1 hover:opacity-60 transition"
              >
                Создать первый пост
              </button>
            </div>
          )}
        </div>
      )}

      {showCreatePost && (
        <CreatePostModal
          onClose={() => setShowCreatePost(false)}
          onSuccess={(newPost) => {
            setMyPosts([newPost, ...myPosts]);
            setShowCreatePost(false);
          }}
        />
      )}
    </main>
  );
}
