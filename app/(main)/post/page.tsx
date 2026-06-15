// app/gallery/page.tsx
import Image from "next/image";
import Link from "next/link";
import { getApprovedPosts } from "@/actions/public/posts";

export const metadata = {
  title: "Галерея Образов | VEYLA",
  description: "Вдохновляющие образы от наших клиентов",
};

function safeImageSrc(value?: string | null) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export default async function GalleryPage() {
  const result = await getApprovedPosts();

  if (!result.success || !result.data) {
    return (
      <main className="pt-20 pb-10 text-center">
        <p className="text-sm uppercase tracking-[0.3em] text-red-500">
          {result.error || "Ошибка загрузки галереи"}
        </p>
      </main>
    );
  }

  const posts = result.data;

  return (
    <main className="pt-20 pb-10 px-4 md:px-10 max-w-7xl mx-auto">
      <div className="text-center py-8 md:py-12">
        <h1 className="text-sm md:text-lg uppercase tracking-[0.3em]">
          Галерея Образов
        </h1>
        <p className="text-xs uppercase tracking-[0.2em] opacity-60 mt-2">
          Вдохновляющие истории от наших клиентов
        </p>
      </div>

      {posts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {posts.map((post: any) => {
            const postImage = safeImageSrc(post.imageUrl);
            const authorImage = safeImageSrc(post.author?.image);
            const productThumb = safeImageSrc(post.product?.images?.[0]?.url);

            return (
              <div
                key={post.id}
                className="group relative overflow-hidden bg-black/5"
              >
                {postImage ? (
                  <div className="relative w-full aspect-[3/4]">
                    <Image
                      src={postImage}
                      alt={post.title || "Образ"}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                ) : (
                  <div className="w-full aspect-[3/4] flex items-center justify-center text-sm text-neutral-400">
                    Нет изображения
                  </div>
                )}

                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex flex-col justify-end p-6">
                  {post.author && (
                    <div className="flex items-center gap-3 mb-3">
                      {authorImage ? (
                        <div className="relative w-8 h-8 rounded-full overflow-hidden border border-white/30">
                          <Image
                            src={authorImage}
                            alt={post.author.name || "Автор"}
                            fill
                            className="object-cover"
                            sizes="32px"
                          />
                        </div>
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-xs text-white">
                          {post.author.name?.[0]?.toUpperCase() || "A"}
                        </div>
                      )}

                      <span className="text-white text-xs uppercase tracking-wider">
                        {post.author.name || "Аноним"}
                      </span>
                    </div>
                  )}

                  {post.product && (
                    <Link
                      href={`/products/${post.product.id}`}
                      className="flex items-center gap-2 bg-white/10 backdrop-blur px-3 py-2 hover:bg-white/20 transition"
                    >
                      <div className="relative w-10 h-10 bg-white/10 flex-shrink-0 overflow-hidden">
                        {productThumb ? (
                          <Image
                            src={productThumb}
                            alt={post.product.name}
                            fill
                            className="object-cover"
                            sizes="40px"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[10px] text-white/50">
                            —
                          </div>
                        )}
                      </div>

                      <span className="text-white text-xs uppercase tracking-wider line-clamp-1">
                        {post.product.name}
                      </span>
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-20">
          <p className="text-sm uppercase tracking-[0.3em] opacity-60">
            Галерея пуста — стань первым!
          </p>
          <Link
            href="/profile"
            className="inline-block mt-6 text-xs uppercase tracking-widest border-b pb-1 hover:opacity-60 transition"
          >
            Опубликуй свой образ
          </Link>
        </div>
      )}
    </main>
  );
}
