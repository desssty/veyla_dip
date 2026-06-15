"use server";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-guards";
import { success, failure, ActionResult } from "@/lib/action-result";
import { getString } from "@/lib/form-helpers";

/**
 * Одобрение поста
 */
export async function approvePost(postId: string): Promise<ActionResult<void>> {
  try {
    await requireAdmin();

    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post) return failure("Пост не найден");
    if (post.status !== "PENDING")
      return failure("Можно одобрить только ожидающие посты");

    await prisma.post.update({
      where: { id: postId },
      data: {
        status: "APPROVED",
        rejectionReason: null, // На случай если ранее был reject и потом снова pending
      },
    });

    return { success: true, data: undefined };
  } catch (error) {
    return failure("Ошибка при одобрении поста");
  }
}

/**
 * Отклонение поста (обязательно с причиной)
 */
export async function rejectPost(
  formData: FormData,
): Promise<ActionResult<void>> {
  try {
    await requireAdmin();

    const id = getString(formData, "id");
    const reason = getString(formData, "reason"); // Причина обязательна!

    if (!reason.trim()) return failure("Укажите причину отклонения");

    const post = await prisma.post.findUnique({ where: { id } });
    if (!post) return failure("Пост не найден");
    if (post.status !== "PENDING")
      return failure("Можно отклонить только ожидающие посты");

    await prisma.post.update({
      where: { id },
      data: {
        status: "REJECTED",
        rejectionReason: reason,
      },
    });

    return { success: true, data: undefined };
  } catch (error: any) {
    return failure(error.message || "Ошибка при отклонении поста");
  }
}

/**
 * Получение всех постов на модерацию
 */
export async function getPendingPosts(): Promise<ActionResult<any[]>> {
  try {
    await requireAdmin(); // Доступ только админу

    const posts = await prisma.post.findMany({
      where: { status: "PENDING" },
      include: {
        author: { select: { id: true, email: true, name: true } },
        product: { select: { id: true, name: true, image1: true } },
      },
      orderBy: { createdAt: "asc" },
    });

    return success(posts);
  } catch (error) {
    return failure("Ошибка при получении постов на модерацию");
  }
}

/**
 * Получение ВСЕХ постов (для статистики / истории)
 */
export async function getAllPostsForAdmin(): Promise<ActionResult<any[]>> {
  try {
    await requireAdmin();

    const posts = await prisma.post.findMany({
      include: {
        author: { select: { id: true, email: true, name: true } },
        product: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return success(posts);
  } catch (error) {
    return failure("Ошибка при получении списка постов");
  }
}

export async function deletePost(postId: string): Promise<ActionResult<void>> {
  try {
    await requireAdmin();

    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { imageUrl: true },
    });

    if (!post) return failure("Пост не найден");

    // Удаляем пост из базы
    await prisma.post.delete({
      where: { id: postId },
    });

    // TODO: При необходимости — удалить файл изображения с диска
    // if (post.imageUrl) {
    //   const filePath = path.join(process.cwd(), 'public', post.imageUrl);
    //   await fs.unlink(filePath).catch(() => {}); // не падаем если файл не найден
    // }

    return success(undefined);
  } catch (error: any) {
    console.error(error);
    return failure("Ошибка при удалении поста");
  }
}
