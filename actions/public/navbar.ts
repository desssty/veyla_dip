// actions/public/navbar.ts
"use server";

import { prisma } from "@/lib/prisma";
import { success, failure, ActionResult } from "@/lib/action-result";
import { notDeleted } from "@/lib/soft-delete";

export async function getNavbarData(): Promise<
  ActionResult<{
    collections: any[];
    categories: any[];
  }>
> {
  try {
    const [collections, categories] = await Promise.all([
      prisma.collection.findMany({
        where: notDeleted,
        select: { id: true, name: true },
        orderBy: { createdAt: "desc" },
        take: 8,
      }),

      prisma.category.findMany({
        where: {
          ...notDeleted,
          subcategories: {
            some: { deletedAt: null },
          },
        },
        select: {
          id: true,
          name: true,
          subcategories: {
            where: notDeleted,
            select: { id: true, name: true },
            orderBy: { name: "asc" },
          },
        },
        orderBy: { name: "asc" },
      }),
    ]);

    return success({ collections, categories });
  } catch (error) {
    return failure("Ошибка загрузки меню");
  }
}
