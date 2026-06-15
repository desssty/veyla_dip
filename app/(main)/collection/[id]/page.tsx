// app/collection/[id]/page.tsx
import { notFound } from "next/navigation";
import { getCollection } from "@/actions/public/collections";
import ProductPreviewCard from "@/components/ProductPreviewCard";
import CollectionGallery from "@/components/CollectionGallery";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const result = await getCollection(id);
  if (!result.success) return { title: "Коллекция не найдена" };
  return {
    title: `${result.data.name} — VEYLA`,
    description: `Коллекция ${result.data.name} — все товары`,
  };
}

export default async function CollectionPage({ params }: Props) {
  const { id } = await params;
  const result = await getCollection(id);

  if (!result.success || !result.data) {
    notFound();
  }

  const collection = result.data;

  // Сортированные URL картинок
  const images: string[] = [...(collection.images ?? [])]
    .sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0))
    .map((img: any) => img.url)
    .filter(Boolean);

  const products = collection.products ?? [];

  return (
    <main className="pt-16 md:pt-20 mb-10">
      {/* Заголовок */}
      <div className="text-center py-6 sm:py-8 md:py-10 px-4">
        <p className="text-[10px] sm:text-xs uppercase tracking-[0.4em] opacity-50 mb-2">
          Коллекция
        </p>
        <h1 className="text-base sm:text-lg md:text-xl uppercase tracking-[0.3em]">
          {collection.name}
        </h1>
        {collection.description && (
          <p className="text-xs sm:text-sm opacity-60 mt-3 sm:mt-4 max-w-md mx-auto uppercase tracking-wider leading-relaxed">
            {collection.description}
          </p>
        )}
      </div>

      {/* Галерея */}
      <CollectionGallery images={images} collectionName={collection.name} />

      {/* Товары */}
      {products.length > 0 ? (
        <div className="mt-8 md:mt-12 px-3 md:px-6">
          <div className="text-center mb-6 md:mb-8">
            <p className="text-[10px] sm:text-xs uppercase tracking-[0.4em] opacity-50 mb-2">
              Ассортимент
            </p>
            <h2 className="text-xs sm:text-sm uppercase tracking-[0.3em] opacity-80">
              Товары коллекции
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-4 max-w-7xl mx-auto">
            {products.map((product: any) => (
              <ProductPreviewCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center py-16 md:py-20 px-4">
          <p className="text-xs sm:text-sm uppercase tracking-[0.3em] opacity-60">
            В этой коллекции ещё нет товаров
          </p>
        </div>
      )}
    </main>
  );
}
