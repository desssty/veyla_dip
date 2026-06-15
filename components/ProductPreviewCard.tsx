// components/ProductPreviewCard.tsx
"use client";

import Image from "next/image";
import Link from "next/link";

type ProductImage = {
  id?: string;
  url: string;
  order?: number;
};

type Product = {
  id: string;
  name: string;
  priceInCents?: number;
  images?: ProductImage[];
};

export default function ProductPreviewCard({ product }: { product: Product }) {
  // Берём отсортированные изображения (если order есть)
  const sorted = [...(product.images ?? [])].sort(
    (a, b) => (a.order ?? 0) - (b.order ?? 0),
  );

  const primaryImage = sorted[0]?.url ?? null;
  const hoverImage = sorted[1]?.url ?? null;

  if (!primaryImage) {
    // Fallback на случай, если у товара нет изображений
    return (
      <Link href={`/product/${product.id}`}>
        <div className="group cursor-pointer space-y-2">
          <div className="relative w-full aspect-[4/5] md:aspect-[5/6] bg-gray-100 flex items-center justify-center">
            <span className="text-xs uppercase tracking-widest opacity-30">
              Нет фото
            </span>
          </div>
          <div className="text-[10px] md:text-xs lg:text-sm uppercase tracking-[0.25em] opacity-50 text-center">
            {product.name}
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link href={`/product/${product.id}`}>
      <div className="group cursor-pointer space-y-2">
        {/* IMAGE */}
        <div className="relative w-full aspect-[4/5] md:aspect-[5/6] overflow-hidden bg-gray-50">
          {/* Основная картинка */}
          <Image
            src={primaryImage}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            className={`
              object-cover
              transition-all duration-700 ease-out
              group-hover:scale-[1.03]
              ${hoverImage ? "group-hover:opacity-0" : ""}
            `}
          />

          {/* Hover-картинка (вторая по очереди) */}
          {hoverImage && (
            <Image
              src={hoverImage}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
              className="
                object-cover
                opacity-0
                transition-all duration-700 ease-out
                group-hover:opacity-100
                group-hover:scale-[1.03]
              "
            />
          )}
        </div>

        {/* NAME */}
        <div
          className="
            text-[10px]
            md:text-xs
            lg:text-sm
            uppercase
            tracking-[0.25em]
            opacity-50
            text-center
            group-hover:opacity-90
            transition
          "
        >
          {product.name}
        </div>

        {/* PRICE */}
      </div>
    </Link>
  );
}
