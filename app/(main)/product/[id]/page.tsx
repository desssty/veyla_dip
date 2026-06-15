// app/products/[id]/page.tsx
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

import { getProduct } from "@/actions/admin/products";
import { checkIsFavorite } from "@/actions/user/favorites";

import FavoriteButton from "./_components/FavoriteButton";
import BackButton from "./_components/BackButton";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function ProductPage({ params }: Props) {
  const { id } = await params;

  const [productResult, session] = await Promise.all([
    getProduct(id),
    getServerSession(authOptions),
  ]);

  if (!productResult.success || !productResult.data) {
    notFound();
  }

  const product = productResult.data;

  const isLoggedIn = !!session?.user;
  const isAdmin = session?.user?.role === "ADMIN";
  const canFavorite = isLoggedIn && !isAdmin;

  let initialIsFavorited = false;

  if (canFavorite) {
    const favoriteResult = await checkIsFavorite(id);
    if (favoriteResult.success) {
      initialIsFavorited = !!favoriteResult.data;
    }
  }

  const images = product.images ?? [];

  const price = (product.priceInCents / 100).toLocaleString("ru-RU", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const fallbackHref = product.collection
    ? `/collection/${product.collection.id}`
    : "/";

  return (
    <main className="pt-20 px-4 md:px-8 lg:px-10 max-w-6xl mx-auto">
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 items-start">
        {/* Первые 2 фотографии */}
        {images.slice(0, 2).map((image, index) => (
          <div
            key={image.id}
            className="relative w-full aspect-[3/4] bg-neutral-50 overflow-hidden"
          >
            <Image
              src={image.url}
              alt={product.name}
              fill
              className="object-contain"
              priority={index === 0}
              sizes="(max-width: 768px) 100vw, 50vw"
            />

            {index === 0 && (
              <div className="absolute top-4 right-4 z-10">
                {canFavorite ? (
                  <FavoriteButton productId={id} initial={initialIsFavorited} />
                ) : !isAdmin ? (
                  <Link
                    href={`/login?callbackUrl=${encodeURIComponent(
                      `/products/${id}`,
                    )}`}
                    className="inline-flex items-center justify-center w-11 h-11 bg-white/80 backdrop-blur rounded-full border border-black/10 hover:opacity-80 transition"
                    aria-label="Войти, чтобы добавить в избранное"
                  >
                    <FavoriteHeartIcon filled={false} />
                  </Link>
                ) : null}
              </div>
            )}
          </div>
        ))}

        {/* Блок данных */}
        <div className="space-y-4 md:space-y-5 text-center md:text-left py-2">
          <h1 className="text-sm md:text-lg uppercase tracking-[0.3em]">
            {product.name}
          </h1>

          {product.collection && (
            <Link
              href={`/collection/${product.collection.id}`}
              className="block text-xs uppercase tracking-[0.25em] opacity-60 hover:opacity-100 transition"
            >
              {product.collection.name}
            </Link>
          )}

          {product.subcategory && (
            <p className="text-xs uppercase tracking-[0.2em] opacity-50">
              {product.subcategory.category?.name
                ? `${product.subcategory.category.name} / `
                : null}
              {product.subcategory.name}
            </p>
          )}

          {product.description && (
            <p className="text-sm opacity-70 leading-relaxed max-w-md mx-auto md:mx-0">
              {product.description}
            </p>
          )}

          <div className="text-sm md:text-base">{price} ₽</div>

          <div className="pt-2">
            <BackButton fallbackHref={fallbackHref} />
          </div>
        </div>

        {/* Остальные фотографии */}
        {images.slice(2).map((image) => (
          <div
            key={image.id}
            className="relative w-full aspect-[3/4] bg-neutral-50 overflow-hidden"
          >
            <Image
              src={image.url}
              alt={product.name}
              fill
              className="object-contain"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </div>
        ))}

        {/* Если вообще нет фото */}
        {images.length === 0 && (
          <div className="md:col-span-2 h-[300px] flex items-center justify-center bg-neutral-50 text-sm text-neutral-400">
            Нет изображений
          </div>
        )}
      </section>
    </main>
  );
}

function FavoriteHeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
    </svg>
  );
}
