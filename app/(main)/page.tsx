// app/page.tsx
import { getCollectionsForHome } from "@/actions/public/collections";
import ProductPreviewCard from "@/components/ProductPreviewCard";
import CollectionGallery from "@/components/CollectionGallery";

export default async function HomePage() {
  const result = await getCollectionsForHome();

  if (!result.success || !result.data.length) {
    return (
      <main className="pt-16 flex items-center justify-center min-h-[60vh]">
        <p className="text-sm uppercase tracking-[0.3em] opacity-50">
          Пока нет коллекций
        </p>
      </main>
    );
  }

  const [latest] = result.data;

  // Сортированный массив URL изображений
  const images: string[] = [...(latest.images ?? [])]
    .sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0))
    .map((img: any) => img.url)
    .filter(Boolean);

  const latestProducts = (latest.products ?? []).slice(0, 5);

  return (
    <main className="pt-16 md:pt-20 mb-10">
      {/* Заголовок */}
      <div className="text-center py-6 sm:py-8 md:py-10 px-4">
        <p className="text-[10px] sm:text-xs uppercase tracking-[0.4em] opacity-50 mb-2">
          Новая коллекция
        </p>
        <h1 className="text-base sm:text-lg md:text-xl uppercase tracking-[0.3em]">
          {latest.name}
        </h1>
      </div>

      {/* Галерея коллекции (1 → 2+3 → 4 → 5+6 → ...) */}
      <CollectionGallery
        images={images}
        collectionName={latest.name}
        linkHref={`/collection/${latest.id}`}
      />

      {/* Товары */}
      {latestProducts.length > 0 && (
        <div className="mt-8 md:mt-12 px-3 md:px-6">
          <div className="text-center mb-6 md:mb-8">
            <p className="text-[10px] sm:text-xs uppercase tracking-[0.4em] opacity-50 mb-2">
              Из коллекции
            </p>
            <h2 className="text-xs sm:text-sm uppercase tracking-[0.3em] opacity-80">
              Избранные товары
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 md:gap-4 max-w-6xl mx-auto">
            {latestProducts.map((product: any) => (
              <ProductPreviewCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
