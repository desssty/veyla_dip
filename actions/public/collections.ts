// actions/public/collections.ts
"use server";

import { prisma } from "@/lib/prisma";
import { success, failure, ActionResult } from "@/lib/action-result";
import { notDeleted } from "@/lib/soft-delete";

export async function getCollectionsForHome(): Promise<ActionResult<any[]>> {
  try {
    const collections = await prisma.collection.findMany({
      where: notDeleted,
      orderBy: { createdAt: "desc" },
      include: {
        images: {
          where: notDeleted,
          orderBy: { order: "asc" },
        },
        products: {
          where: {
            ...notDeleted,
            isAvailableForPurchase: true,
          },
          orderBy: { createdAt: "desc" },
          take: 5,
          select: {
            id: true,
            name: true,
            priceInCents: true,
            isAvailableForPurchase: true,
            images: {
              where: notDeleted,
              orderBy: { order: "asc" },
              take: 1,
            },
          },
        },
      },
      take: 3,
    });

    return success(collections);
  } catch (error) {
    return failure("Ошибка при загрузке коллекций");
  }
}

export async function getCollection(id: string): Promise<ActionResult<any>> {
  try {
    const collection = await prisma.collection.findFirst({
      where: { id, ...notDeleted },
      include: {
        images: {
          where: notDeleted,
          orderBy: { order: "asc" },
        },
        products: {
          where: {
            ...notDeleted,
            isAvailableForPurchase: true,
          },
          orderBy: { createdAt: "desc" },
          include: {
            images: {
              where: notDeleted,
              orderBy: { order: "asc" },
              take: 1,
            },
          },
        },
      },
    });

    if (!collection) return failure("Коллекция не найдена");
    return success(collection);
  } catch (error) {
    return failure("Ошибка загрузки коллекции");
  }
}

/**
 * Список всех активных коллекций для страницы /collection
 */
export async function getAllCollections(): Promise<ActionResult<any[]>> {
  try {
    const collections = await prisma.collection.findMany({
      where: notDeleted,
      orderBy: { createdAt: "desc" },
      include: {
        images: {
          where: notDeleted,
          orderBy: { order: "asc" },
          take: 1,
        },
        _count: {
          select: {
            products: {
              where: { deletedAt: null, isAvailableForPurchase: true },
            },
          },
        },
      },
    });

    return success(collections);
  } catch {
    return failure("Ошибка при загрузке коллекций");
  }
}
