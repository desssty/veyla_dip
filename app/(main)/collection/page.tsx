// app/collections/page.tsx
import Image from "next/image";
import Link from "next/link";
import { getAllCollections } from "@/actions/public/collections";

export const metadata = {
  title: "Коллекции — VEYLA",
  description: "Все коллекции VEYLA",
};

export default async function CollectionsPage() {
  const result = await getAllCollections();

  if (!result.success) {
    return (
      <main className="pt-24 md:pt-32 pb-10 text-center px-4">
        <p className="text-xs sm:text-sm uppercase tracking-[0.2em] text-red-500">
          {result.error || "Ошибка загрузки коллекций"}
        </p>
      </main>
    );
  }

  const collections = result.data;

  return (
    <main className="pt-20 md:pt-24 pb-10 px-4 md:px-10 max-w-7xl mx-auto">
      {/* ЗАГОЛОВОК */}
      <div className="text-center py-6 sm:py-8 md:py-12">
        <h1 className="text-base sm:text-lg md:text-xl uppercase tracking-[0.3em]">
          Коллекции
        </h1>
      </div>

      {/* СЕТКА */}
      {collections.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-10">
          {collections.map((collection: any, idx: number) => {
            const firstImage = collection.images?.[0]?.url ?? null;
            const productCount = collection._count?.products ?? 0;

            return (
              <Link
                key={collection.id}
                href={`/collection/${collection.id}`}
                className="group flex flex-col items-center"
              >
                {/* ФОТО */}
                <div className="relative w-full aspect-[4/5] bg-gray-50 overflow-hidden">
                  {firstImage ? (
                    <>
                      <Image
                        src={firstImage}
                        alt={collection.name}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                        priority={idx < 3}
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-500" />
                    </>
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-xs uppercase tracking-widest opacity-30">
                        Нет фото
                      </span>
                    </div>
                  )}
                </div>

                {/* НАЗВАНИЕ */}
                <div className="mt-4 md:mt-5 text-center space-y-1">
                  <h2 className="text-xs sm:text-sm md:text-base uppercase tracking-[0.25em] group-hover:opacity-70 transition-opacity">
                    {collection.name}
                  </h2>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-16 md:py-20">
          <p className="text-xs sm:text-sm uppercase tracking-[0.3em] opacity-60">
            Коллекции пока не добавлены
          </p>
        </div>
      )}
    </main>
  );
}
