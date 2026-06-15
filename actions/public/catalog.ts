// actions/public/catalog.ts
"use server";

import { prisma } from "@/lib/prisma";
import { success, failure, ActionResult } from "@/lib/action-result";
import { notDeleted } from "@/lib/soft-delete";

export async function getCatalogData(categoryIds?: string[]): Promise<
  ActionResult<{
    products: any[];
    categories: any[];
  }>
> {
  try {
    const [products, categories] = await Promise.all([
      prisma.product.findMany({
        where: {
          ...notDeleted,
          isAvailableForPurchase: true,
          collection: { deletedAt: null },
          subcategory: {
            deletedAt: null,
            category: { deletedAt: null },
          },
          ...(categoryIds &&
            categoryIds.length > 0 && {
              subcategory: {
                deletedAt: null,
                category: {
                  deletedAt: null,
                  id: { in: categoryIds },
                },
              },
            }),
        },
        include: {
          images: {
            where: notDeleted,
            orderBy: { order: "asc" },
          },
          subcategory: {
            include: { category: true },
          },
        },
        orderBy: { createdAt: "desc" },
      }),

      prisma.category.findMany({
        where: {
          ...notDeleted,
          subcategories: {
            some: { deletedAt: null },
          },
        },
        orderBy: { name: "asc" },
      }),
    ]);

    const shuffledProducts = [...products].sort(() => Math.random() - 0.5);

    return success({ products: shuffledProducts, categories });
  } catch (error) {
    return failure("Ошибка загрузки каталога");
  }
}
