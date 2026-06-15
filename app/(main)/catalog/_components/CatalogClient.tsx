// app/catalog/_components/CatalogClient.tsx
"use client";

import { useRouter } from "next/navigation";
import ProductPreviewCard from "@/components/ProductPreviewCard";
import { cn } from "@/lib/utils";

type ProductImage = {
  id?: string;
  url: string;
  order?: number;
};

type Product = {
  id: string;
  name: string;
  description: string;
  priceInCents: number;
  isAvailableForPurchase: boolean;
  images?: ProductImage[];
  subcategoryId: string;
  collectionId: string;
  subcategory?: {
    id: string;
    name: string;
    category?: { id: string; name: string };
  };
};

type Category = { id: string; name: string };

type Props = {
  products: Product[];
  categories: Category[];
  initialCategoryIds: string[];
};

export default function CatalogClient({
  products,
  categories,
  initialCategoryIds,
}: Props) {
  const router = useRouter();

  function buildUrl(ids: string[]) {
    if (ids.length === 0) return "/catalog";
    const params = new URLSearchParams();
    ids.forEach((id) => params.append("categories", id));
    return `/catalog?${params.toString()}`;
  }

  function toggleCategory(id: string) {
    const isSelected = initialCategoryIds.includes(id);
    const next = isSelected
      ? initialCategoryIds.filter((c) => c !== id)
      : [...initialCategoryIds, id];
    router.push(buildUrl(next));
  }

  function clearAll() {
    router.push("/catalog");
  }

  const allSelected = initialCategoryIds.length === 0;

  return (
    <main className="pt-20 md:pt-24 pb-10">
      {/* TITLE */}
      <div className="text-center py-6 md:py-10 px-4">
        <h1 className="text-base sm:text-lg md:text-xl uppercase tracking-[0.3em]">
          Каталог
        </h1>
      </div>

      {/* FILTERS — горизонтальный скролл на мобиле */}
      <div className="mb-8 md:mb-12">
        <div className="overflow-x-auto scrollbar-hide">
          <div className="flex justify-start sm:justify-center gap-2 md:gap-3 px-4 md:px-6 min-w-min">
            {/* ALL */}
            <button
              onClick={clearAll}
              className={cn(
                "flex-shrink-0 rounded-full px-4 md:px-6 py-2 text-[11px] sm:text-xs md:text-sm uppercase tracking-widest border transition-colors duration-200 whitespace-nowrap",
                allSelected
                  ? "bg-black text-white border-black"
                  : "bg-white text-black border-black/30 hover:border-black",
              )}
            >
              Все
            </button>

            {/* CATEGORIES */}
            {categories.map((category) => {
              const isActive = initialCategoryIds.includes(category.id);
              return (
                <button
                  key={category.id}
                  onClick={() => toggleCategory(category.id)}
                  className={cn(
                    "flex-shrink-0 rounded-full px-4 md:px-6 py-2 text-[11px] sm:text-xs md:text-sm uppercase tracking-widest border transition-colors duration-200 whitespace-nowrap",
                    isActive
                      ? "bg-black text-white border-black"
                      : "bg-white text-black border-black/30 hover:border-black",
                  )}
                >
                  {category.name}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* PRODUCTS */}
      {products.length > 0 ? (
        <div className="flex justify-center px-3 md:px-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-4 w-full max-w-7xl">
            {products.map((product) => (
              <ProductPreviewCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center py-16 md:py-20 px-4">
          <p className="text-xs sm:text-sm uppercase tracking-[0.3em] opacity-60">
            Нет товаров в выбранных категориях
          </p>
        </div>
      )}
    </main>
  );
}
