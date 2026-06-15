// actions/user/posts.ts
"use server";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth-guards";
import {
  success,
  successVoid,
  failure,
  ActionResult,
} from "@/lib/action-result";
import { getString, getStringOrNull, getFileOrNull } from "@/lib/form-helpers";
import { uploadOptionalImage } from "@/lib/image-helpers";
import { softDeleteData, notDeleted } from "@/lib/soft-delete";

/**
 * Создание нового поста пользователем.
 * Пост уходит в статус PENDING и ждёт модерации.
 *
 * formData:
 *   title (optional) — заголовок поста
 *   imageUrl (required) — File с изображением
 *   productId (optional) — если пост привязан к товару
 */
export async function createPost(
  formData: FormData,
): Promise<ActionResult<{ id: string }>> {
  try {
    const user = await requireUser();

    const title = getString(formData, "title");
    const productId = getStringOrNull(formData, "productId");

    // Можно привязывать только к активному и видимому товару
    if (productId) {
      const exists = await prisma.product.findFirst({
        where: {
          id: productId,
          ...notDeleted,
          isAvailableForPurchase: true,
          collection: { deletedAt: null },
        },
      });
      if (!exists) return failure("Товар не найден или недоступен");
    }

    const imageUrl = await uploadOptionalImage(
      getFileOrNull(formData, "imageUrl"),
      "posts",
    );
    if (!imageUrl) return failure("Пожалуйста, добавьте фотографию");

    const post = await prisma.post.create({
      data: {
        title: title || "Без названия",
        content: "",
        imageUrl,
        authorId: user.id,
        productId,
      },
    });

    return success({ id: post.id });
  } catch (error: any) {
    return failure(error.message || "Ошибка при создании поста");
  }
}

/**
 * Soft-удаление поста (только своего).
 * Файл изображения остаётся на диске — для возможного восстановления.
 */
export async function deleteMyPost(
  postId: string,
): Promise<ActionResult<void>> {
  try {
    const user = await requireUser();

    const post = await prisma.post.findFirst({
      where: { id: postId, authorId: user.id, ...notDeleted },
    });
    if (!post) return failure("Пост не найден");

    await prisma.post.update({
      where: { id: postId },
      data: softDeleteData(),
    });

    return successVoid();
  } catch (error: any) {
    return failure(error.message || "Ошибка при удалении поста");
  }
}

/**
 * Получение постов текущего пользователя.
 *
 * Не показываем:
 *  - soft-deleted посты
 *  - посты, привязанные к товару, который:
 *      * удалён (deletedAt != null)
 *      * скрыт (isAvailableForPurchase = false)
 *      * принадлежит удалённой коллекции
 *
 * Если post.productId === null → показываем (нет зависимости от товара).
 */
export async function getMyPosts(): Promise<ActionResult<any[]>> {
  try {
    const user = await requireUser();

    const posts = await prisma.post.findMany({
      where: {
        authorId: user.id,
        ...notDeleted,
        OR: [
          { productId: null },
          {
            product: {
              deletedAt: null,
              isAvailableForPurchase: true,
              collection: { deletedAt: null },
            },
          },
        ],
      },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            images: {
              where: notDeleted,
              orderBy: { order: "asc" },
              take: 1,
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return success(posts);
  } catch {
    return failure("Ошибка при получении постов");
  }
}
