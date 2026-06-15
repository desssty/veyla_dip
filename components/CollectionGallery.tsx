// components/CollectionGallery.tsx
import Image from "next/image";
import Link from "next/link";

type GalleryProps = {
  images: string[];
  collectionName: string;
  /** Если передан — каждая картинка обёрнута в Link */
  linkHref?: string;
};

/**
 * Раскладка коллекции:
 *  - Картинка 1 (и каждая 1 в новом цикле) → full-screen
 *  - Картинки 2 + 3 → две колонки рядом
 *  - Картинка 4 → full-screen
 *  - Картинки 5 + 6 → две колонки рядом
 *  - и т.д.
 *
 * Адаптивно:
 *  - На мобиле full-screen картинки остаются full-screen
 *  - "Пары" на мобиле идут друг под другом (1 колонка), на md+ — 2 колонки
 */
export default function CollectionGallery({
  images,
  collectionName,
  linkHref,
}: GalleryProps) {
  if (images.length === 0) return null;

  // Группируем картинки в блоки по схеме [1, 2, 1, 2, 1, 2, ...]
  type Block =
    | { type: "single"; image: string; index: number }
    | { type: "pair"; images: string[]; startIndex: number };

  const blocks: Block[] = [];
  let i = 0;

  while (i < images.length) {
    // 1. Одиночная full-screen картинка
    blocks.push({ type: "single", image: images[i], index: i });
    i++;

    // 2. Пара картинок (если есть)
    if (i < images.length) {
      const pair = images.slice(i, i + 2);
      blocks.push({ type: "pair", images: pair, startIndex: i });
      i += 2;
    }
  }

  // Хелпер: оборачивает в Link если задан href
  const wrap = (key: string, children: React.ReactNode, className?: string) => {
    if (linkHref) {
      return (
        <Link key={key} href={linkHref} className={className}>
          {children}
        </Link>
      );
    }
    return (
      <div key={key} className={className}>
        {children}
      </div>
    );
  };

  return (
    <div className="flex flex-col">
      {blocks.map((block, blockIdx) => {
        if (block.type === "single") {
          const isHero = block.index === 0;
          return wrap(
            `single-${block.index}`,
            <div
              className={`
                relative w-full
                ${isHero ? "h-[70vh] sm:h-[85vh] md:h-screen" : "h-[60vh] sm:h-[75vh] md:h-[85vh]"}
                active:scale-[0.99] transition-transform duration-500 ease-out
              `}
            >
              <Image
                src={block.image}
                alt={`${collectionName} — фото ${block.index + 1}`}
                fill
                priority={isHero}
                sizes="100vw"
                className="object-cover"
              />
            </div>,
            "block group cursor-pointer",
          );
        }

        // pair: 2 картинки рядом (на мобиле — в столбик)
        return (
          <div
            key={`pair-${block.startIndex}`}
            className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4 px-3 md:px-6 py-3 md:py-4"
          >
            {block.images.map((img, idx) => {
              const absoluteIndex = block.startIndex + idx;
              return wrap(
                `pair-${absoluteIndex}`,
                <div
                  className="
                    relative w-full
                    aspect-[3/4] md:aspect-[4/5] lg:aspect-[3/4]
                    active:scale-[0.97] transition-transform duration-500 ease-out
                  "
                >
                  <Image
                    src={img}
                    alt={`${collectionName} — фото ${absoluteIndex + 1}`}
                    sizes="(max-width: 768px) 100vw, 50vw"
                    fill
                    className="object-cover"
                  />
                </div>,
                "block group cursor-pointer",
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
