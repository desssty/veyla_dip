// actions/public/favorites.ts
"use server";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth-guards";
import { success, failure, ActionResult } from "@/lib/action-result";
import { notDeleted } from "@/lib/soft-delete";

type FavoriteToggle = {
  isFavorited: boolean;
  message: string;
};

/**
 * Добавить / убрать из избранного.
 */
export async function toggleFavorite(
  productId: string,
): Promise<ActionResult<FavoriteToggle>> {
  try {
    const user = await requireUser();

    // Только активный товар можно добавить в избранное
    const product = await prisma.product.findFirst({
      where: {
        id: productId,
        ...notDeleted,
        isAvailableForPurchase: true,
        collection: { deletedAt: null },
      },
      select: { id: true },
    });
    if (!product) return failure("Товар не найден или недоступен");

    const existing = await prisma.favorite.findUnique({
      where: { userId_productId: { userId: user.id, productId } },
    });

    if (existing) {
      if (existing.deletedAt) {
        // Был soft-deleted → восстанавливаем
        await prisma.favorite.update({
          where: { id: existing.id },
          data: { deletedAt: null },
        });
        return success({
          isFavorited: true,
          message: "Добавлено в избранное",
        });
      }

      // Активная запись → soft delete
      await prisma.favorite.update({
        where: { id: existing.id },
        data: { deletedAt: new Date() },
      });
      return success({
        isFavorited: false,
        message: "Удалено из избранного",
      });
    }

    // Создаём новую
    await prisma.favorite.create({
      data: { userId: user.id, productId },
    });
    return success({ isFavorited: true, message: "Добавлено в избранное" });
  } catch (error: any) {
    return failure(error.message || "Ошибка при работе с избранным");
  }
}

/**
 * Проверка: в избранном ли товар.
 */
export async function checkIsFavorite(
  productId: string,
): Promise<ActionResult<boolean>> {
  try {
    const user = await requireUser();

    const favorite = await prisma.favorite.findUnique({
      where: { userId_productId: { userId: user.id, productId } },
      select: { id: true, deletedAt: true },
    });

    return success(!!favorite && !favorite.deletedAt);
  } catch {
    return success(false); // не залогинен / ошибка → false
  }
}

/**
 * Все избранные товары пользователя.
 * Скрываем те, чей товар удалён, скрыт или коллекция удалена.
 */
export async function getMyFavorites(): Promise<ActionResult<any[]>> {
  try {
    const user = await requireUser();

    const favorites = await prisma.favorite.findMany({
      where: {
        userId: user.id,
        ...notDeleted,
        product: {
          deletedAt: null,
          isAvailableForPurchase: true,
          collection: { deletedAt: null },
        },
      },
      include: {
        product: {
          include: {
            images: {
              where: notDeleted,
              orderBy: { order: "asc" },
            },
            subcategory: { select: { name: true } },
            collection: { select: { name: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const products = favorites.map((f) => ({
      ...f.product,
      favoritedAt: f.createdAt,
      favoriteId: f.id,
    }));

    return success(products);
  } catch (error) {
    return failure("Ошибка при получении избранного");
  }
}
