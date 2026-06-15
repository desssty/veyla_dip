// actions/public/posts.ts
"use server";

import { prisma } from "@/lib/prisma";
import { success, failure, ActionResult } from "@/lib/action-result";
import { PostStatus } from "@prisma/client";
import { notDeleted } from "@/lib/soft-delete";

/**
 * Галерея образов.
 * Показываем только посты, у которых:
 *  - статус APPROVED
 *  - есть картинка
 *  - сам пост не удалён
 *  - автор не удалён
 *  - если есть привязка к товару, то товар активен и не удалён
 *    (если productId == null — показываем как обычный пост)
 */
export async function getApprovedPosts(): Promise<ActionResult<any[]>> {
  try {
    const posts = await prisma.post.findMany({
      where: {
        ...notDeleted,
        status: PostStatus.APPROVED,
        imageUrl: { not: null },
        author: { deletedAt: null },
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
        author: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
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
  } catch (error) {
    console.error("getApprovedPosts error:", error);
    return failure(
      error instanceof Error ? error.message : "Ошибка загрузки галереи",
    );
  }
}
