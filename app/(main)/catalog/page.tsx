// app/catalog/page.tsx
import { getCatalogData } from "@/actions/public/catalog";
import CatalogClient from "./_components/CatalogClient";

export const metadata = {
  title: "Каталог — VEYLA",
};

type Props = {
  searchParams: Promise<{ categories?: string | string[] }>;
};

export default async function CatalogPage({ searchParams }: Props) {
  const { categories } = await searchParams;

  const categoryIds = categories
    ? Array.isArray(categories)
      ? categories
      : [categories]
    : [];

  const result = await getCatalogData(categoryIds);

  if (!result.success) {
    return (
      <main className="pt-24 md:pt-28 pb-10 px-4 text-center">
        <p className="text-sm uppercase tracking-[0.2em] text-red-500">
          {result.error}
        </p>
      </main>
    );
  }

  return (
    <CatalogClient
      products={result.data.products}
      categories={result.data.categories}
      initialCategoryIds={categoryIds}
    />
  );
}
