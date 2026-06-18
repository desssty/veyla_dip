// actions/admin/collections.ts
"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-guards";
import {
  success,
  successVoid,
  failure,
  ActionResult,
} from "@/lib/action-result";
import {
  getString,
  getStringOrNull,
  getFiles,
  getStringArray,
} from "@/lib/form-helpers";
import { uploadOptionalImage, cleanupImages } from "@/lib/image-helpers";
import { softDeleteData, restoreData, notDeleted } from "@/lib/soft-delete";

function revalidateCollectionPaths(id?: string) {
  revalidatePath("/admin/collections");
  revalidatePath("/collections");
  // Если меняется коллекция — могут поменяться и товары
  revalidatePath("/admin/products");
  revalidatePath("/products");
  if (id) {
    revalidatePath(`/admin/collections/${id}/edit`);
    revalidatePath(`/collections/${id}`);
  }
}

// PUBLIC
export async function getCollections(q?: string): Promise<ActionResult<any[]>> {
  try {
    const collections = await prisma.collection.findMany({
      where: {
        ...notDeleted,
        name: q ? { contains: q, mode: "insensitive" } : undefined,
      },
      include: {
        images: { where: notDeleted, orderBy: { order: "asc" } },
      },
      orderBy: { createdAt: "desc" },
    });
    return success(collections);
  } catch {
    return failure("Ошибка при получении коллекций");
  }
}

// ADMIN — всё
export async function getCollectionsAdmin(): Promise<ActionResult<any[]>> {
  try {
    await requireAdmin();
    const collections = await prisma.collection.findMany({
      include: { images: { orderBy: { order: "asc" } } },
      orderBy: { createdAt: "desc" },
    });
    return success(collections);
  } catch {
    return failure("Ошибка при получении коллекций");
  }
}

export async function getCollectionById(
  id: string,
): Promise<ActionResult<any>> {
  try {
    await requireAdmin();
    const coll = await prisma.collection.findUnique({
      where: { id },
      include: { images: { orderBy: { order: "asc" } } },
    });
    if (!coll) return failure("Коллекция не найдена");
    return success(coll);
  } catch {
    return failure("Ошибка при получении коллекции");
  }
}

export async function createCollection(
  formData: FormData,
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdmin();

    const name = getString(formData, "name");
    const description = getStringOrNull(formData, "description");

    const files = getFiles(formData, "images");
    if (files.length === 0) return failure("Добавьте хотя бы одну фотографию");

    const uploadedUrls: string[] = [];
    try {
      for (const file of files) {
        const url = await uploadOptionalImage(file, "collections");
        if (url) uploadedUrls.push(url);
      }

      const collection = await prisma.collection.create({
        data: {
          name,
          description,
          images: {
            create: uploadedUrls.map((url, i) => ({ url, order: i })),
          },
        },
      });

      revalidateCollectionPaths(collection.id);
      return success({ id: collection.id });
    } catch (err) {
      await cleanupImages(uploadedUrls);
      throw err;
    }
  } catch (error: any) {
    return failure(error.message || "Ошибка при создании коллекции");
  }
}

export async function updateCollection(
  formData: FormData,
): Promise<ActionResult<void>> {
  try {
    await requireAdmin();
    const id = getString(formData, "id");

    const existing = await prisma.collection.findUnique({
      where: { id },
      include: { images: { where: notDeleted } },
    });
    if (!existing) return failure("Коллекция не найдена");

    const name = getString(formData, "name");
    const description = getStringOrNull(formData, "description");

    const keepIds = new Set(getStringArray(formData, "keepImageIds"));
    const newFiles = getFiles(formData, "newImages");

    if (keepIds.size === 0 && newFiles.length === 0) {
      return failure("В коллекции должна быть хотя бы одна фотография");
    }

    const toDelete = existing.images.filter((img) => !keepIds.has(img.id));

    const uploadedUrls: string[] = [];
    try {
      for (const file of newFiles) {
        const url = await uploadOptionalImage(file, "collections");
        if (url) uploadedUrls.push(url);
      }

      const maxOrder = existing.images
        .filter((img) => keepIds.has(img.id))
        .reduce((m, img) => Math.max(m, img.order), -1);

      await prisma.$transaction([
        prisma.collection.update({
          where: { id },
          data: { name, description },
        }),
        ...toDelete.map((img) =>
          prisma.collectionImage.update({
            where: { id: img.id },
            data: softDeleteData(),
          }),
        ),
        ...uploadedUrls.map((url, i) =>
          prisma.collectionImage.create({
            data: { url, order: maxOrder + 1 + i, collectionId: id },
          }),
        ),
      ]);

      await cleanupImages(toDelete.map((i) => i.url));

      revalidateCollectionPaths(id);
      return successVoid();
    } catch (err) {
      await cleanupImages(uploadedUrls);
      throw err;
    }
  } catch (error: any) {
    return failure(error.message || "Ошибка при обновлении коллекции");
  }
}

export async function deleteCollection(
  id: string,
): Promise<ActionResult<void>> {
  try {
    await requireAdmin();
    const coll = await prisma.collection.findUnique({ where: { id } });
    if (!coll) return failure("Коллекция не найдена");

    await prisma.$transaction([
      prisma.collection.update({ where: { id }, data: softDeleteData() }),
      prisma.collectionImage.updateMany({
        where: { collectionId: id, deletedAt: null },
        data: softDeleteData(),
      }),
      prisma.product.updateMany({
        where: { collectionId: id, deletedAt: null },
        data: softDeleteData(),
      }),
    ]);

    revalidateCollectionPaths(id);
    return successVoid();
  } catch (error: any) {
    return failure(error.message || "Ошибка при удалении коллекции");
  }
}

export async function restoreCollection(
  id: string,
): Promise<ActionResult<void>> {
  try {
    await requireAdmin();
    await prisma.collection.update({ where: { id }, data: restoreData() });
    revalidateCollectionPaths(id);
    return successVoid();
  } catch (error: any) {
    return failure(error.message || "Ошибка при восстановлении");
  }
}
