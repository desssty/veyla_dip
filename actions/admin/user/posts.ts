// actions/admin/posts.ts
"use server";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-guards";
import {
  success,
  successVoid,
  failure,
  ActionResult,
} from "@/lib/action-result";
import { getString } from "@/lib/form-helpers";
import { cleanupImages } from "@/lib/image-helpers";
import { softDeleteData, restoreData } from "@/lib/soft-delete";

export async function approvePost(postId: string): Promise<ActionResult<void>> {
  try {
    await requireAdmin();
    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post) return failure("Пост не найден");
    if (post.status !== "PENDING")
      return failure("Можно одобрить только ожидающие посты");

    await prisma.post.update({
      where: { id: postId },
      data: { status: "APPROVED", rejectionReason: null },
    });

    return successVoid();
  } catch {
    return failure("Ошибка при одобрении поста");
  }
}

export async function rejectPost(
  formData: FormData,
): Promise<ActionResult<void>> {
  try {
    await requireAdmin();
    const id = getString(formData, "id");
    const reason = getString(formData, "reason");

    if (!reason.trim()) return failure("Укажите причину отклонения");

    const post = await prisma.post.findUnique({ where: { id } });
    if (!post) return failure("Пост не найден");
    if (post.status !== "PENDING")
      return failure("Можно отклонить только ожидающие посты");

    await prisma.post.update({
      where: { id },
      data: { status: "REJECTED", rejectionReason: reason },
    });

    return successVoid();
  } catch (error: any) {
    return failure(error.message || "Ошибка при отклонении поста");
  }
}

export async function getPendingPosts(): Promise<ActionResult<any[]>> {
  try {
    await requireAdmin();
    const posts = await prisma.post.findMany({
      where: { status: "PENDING", deletedAt: null },
      include: {
        author: { select: { id: true, email: true, name: true } },
        product: {
          select: {
            id: true,
            name: true,
            images: {
              where: { deletedAt: null },
              orderBy: { order: "asc" },
              take: 1,
            },
          },
        },
      },
      orderBy: { createdAt: "asc" },
    });
    return success(posts);
  } catch {
    return failure("Ошибка при получении постов на модерацию");
  }
}

// Админ видит абсолютно всё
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
  } catch {
    return failure("Ошибка при получении списка постов");
  }
}

// Мягкое удаление
export async function deletePost(postId: string): Promise<ActionResult<void>> {
  try {
    await requireAdmin();
    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post) return failure("Пост не найден");

    await prisma.post.update({
      where: { id: postId },
      data: softDeleteData(),
    });
    return successVoid();
  } catch {
    return failure("Ошибка при удалении поста");
  }
}

export async function restorePost(postId: string): Promise<ActionResult<void>> {
  try {
    await requireAdmin();
    await prisma.post.update({ where: { id: postId }, data: restoreData() });
    return successVoid();
  } catch {
    return failure("Ошибка при восстановлении");
  }
}

// Полное удаление с файлом — на случай, если нужно
export async function hardDeletePost(
  postId: string,
): Promise<ActionResult<void>> {
  try {
    await requireAdmin();
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { imageUrl: true },
    });
    if (!post) return failure("Пост не найден");

    await prisma.post.delete({ where: { id: postId } });
    if (post.imageUrl) await cleanupImages([post.imageUrl]);
    return successVoid();
  } catch {
    return failure("Ошибка при полном удалении поста");
  }
}
