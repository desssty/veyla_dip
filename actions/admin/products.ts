// actions/admin/products.ts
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
  getInt,
  getFiles,
  getStringArray,
} from "@/lib/form-helpers";
import { uploadOptionalImage, cleanupImages } from "@/lib/image-helpers";
import { softDeleteData, restoreData, notDeleted } from "@/lib/soft-delete";

function revalidateProductPaths(id?: string) {
  revalidatePath("/admin/products");
  revalidatePath("/products");
  if (id) {
    revalidatePath(`/admin/products/${id}/edit`);
    revalidatePath(`/products/${id}`);
  }
}

// PUBLIC — только активные товары в активных коллекциях
export async function getProduct(id: string): Promise<ActionResult<any>> {
  try {
    const product = await prisma.product.findFirst({
      where: {
        id,
        ...notDeleted,
        isAvailableForPurchase: true,
        collection: { deletedAt: null },
      },
      include: {
        images: { where: notDeleted, orderBy: { order: "asc" } },
        subcategory: { include: { category: true } },
        collection: true,
        _count: { select: { favorites: true, posts: true } },
      },
    });
    if (!product) return failure("Товар не найден");
    return success(product);
  } catch {
    return failure("Ошибка при получении товара");
  }
}

export async function getProducts(
  q?: string,
  subcategoryId?: string,
  collectionId?: string,
): Promise<ActionResult<any[]>> {
  try {
    const products = await prisma.product.findMany({
      where: {
        ...notDeleted,
        isAvailableForPurchase: true,
        collection: { deletedAt: null },
        name: q ? { contains: q, mode: "insensitive" } : undefined,
        subcategoryId: subcategoryId || undefined,
        collectionId: collectionId || undefined,
      },
      include: {
        images: {
          where: notDeleted,
          orderBy: { order: "asc" },
          take: 1,
        },
        subcategory: {
          select: { name: true, category: { select: { name: true } } },
        },
        collection: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return success(products);
  } catch {
    return failure("Ошибка при получении товаров");
  }
}

// ADMIN — всё
export async function getProductsAdmin(): Promise<ActionResult<any[]>> {
  try {
    await requireAdmin();
    const products = await prisma.product.findMany({
      include: {
        images: { orderBy: { order: "asc" }, take: 1 },
        subcategory: {
          select: { name: true, category: { select: { name: true } } },
        },
        collection: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return success(products);
  } catch {
    return failure("Ошибка при получении товаров");
  }
}

export async function getProductByIdAdmin(
  id: string,
): Promise<ActionResult<any>> {
  try {
    await requireAdmin();
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        images: { orderBy: { order: "asc" } },
        subcategory: { include: { category: true } },
        collection: true,
      },
    });
    if (!product) return failure("Товар не найден");
    return success(product);
  } catch {
    return failure("Ошибка при получении товара");
  }
}

export async function createProduct(
  formData: FormData,
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdmin();

    const name = getString(formData, "name");
    const description = getString(formData, "description");
    const priceInCents = getInt(formData, "priceInCents");
    if (priceInCents < 0) return failure("Цена не может быть отрицательной");

    const isAvailableForPurchase =
      formData.get("isAvailableForPurchase") !== "false";
    const subcategoryId = getString(formData, "subcategoryId");
    const collectionId = getString(formData, "collectionId");

    const [sub, col] = await Promise.all([
      prisma.subcategory.findUnique({ where: { id: subcategoryId } }),
      prisma.collection.findUnique({ where: { id: collectionId } }),
    ]);
    if (!sub) return failure("Подкатегория не найдена");
    if (!col) return failure("Коллекция не найдена");

    const files = getFiles(formData, "images");
    if (files.length === 0) return failure("Добавьте хотя бы одну фотографию");

    const uploadedUrls: string[] = [];
    try {
      for (const file of files) {
        const url = await uploadOptionalImage(file, "products");
        if (url) uploadedUrls.push(url);
      }

      const product = await prisma.product.create({
        data: {
          name,
          description,
          priceInCents,
          isAvailableForPurchase,
          subcategoryId,
          collectionId,
          images: {
            create: uploadedUrls.map((url, i) => ({ url, order: i })),
          },
        },
      });

      revalidateProductPaths(product.id);
      return success({ id: product.id });
    } catch (err) {
      await cleanupImages(uploadedUrls);
      throw err;
    }
  } catch (error: any) {
    return failure(error.message || "Ошибка при создании товара");
  }
}

export async function updateProduct(
  formData: FormData,
): Promise<ActionResult<void>> {
  try {
    await requireAdmin();
    const id = getString(formData, "id");

    const product = await prisma.product.findUnique({
      where: { id },
      include: { images: { where: notDeleted } },
    });
    if (!product) return failure("Товар не найден");

    const name = getString(formData, "name");
    const description = getString(formData, "description");
    const priceInCents = getInt(formData, "priceInCents");
    if (priceInCents < 0) return failure("Цена не может быть отрицательной");

    const isAvailableForPurchase =
      formData.get("isAvailableForPurchase") !== "false";
    const subcategoryId = getString(formData, "subcategoryId");
    const collectionId = getString(formData, "collectionId");

    const keepIds = new Set(getStringArray(formData, "keepImageIds"));
    const newFiles = getFiles(formData, "newImages");

    if (keepIds.size === 0 && newFiles.length === 0) {
      return failure("У товара должна быть хотя бы одна фотография");
    }

    const toDelete = product.images.filter((img) => !keepIds.has(img.id));

    const uploadedUrls: string[] = [];
    try {
      for (const file of newFiles) {
        const url = await uploadOptionalImage(file, "products");
        if (url) uploadedUrls.push(url);
      }

      const maxOrder = product.images
        .filter((img) => keepIds.has(img.id))
        .reduce((m, img) => Math.max(m, img.order), -1);

      await prisma.$transaction([
        prisma.product.update({
          where: { id },
          data: {
            name,
            description,
            priceInCents,
            isAvailableForPurchase,
            subcategoryId,
            collectionId,
          },
        }),
        ...toDelete.map((img) =>
          prisma.productImage.update({
            where: { id: img.id },
            data: softDeleteData(),
          }),
        ),
        ...uploadedUrls.map((url, i) =>
          prisma.productImage.create({
            data: { url, order: maxOrder + 1 + i, productId: id },
          }),
        ),
      ]);

      await cleanupImages(toDelete.map((i) => i.url));

      revalidateProductPaths(id);
      return successVoid();
    } catch (err) {
      await cleanupImages(uploadedUrls);
      throw err;
    }
  } catch (error: any) {
    return failure(error.message || "Ошибка при обновлении товара");
  }
}

export async function deleteProduct(id: string): Promise<ActionResult<void>> {
  try {
    await requireAdmin();
    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) return failure("Товар не найден");

    await prisma.$transaction([
      prisma.product.update({ where: { id }, data: softDeleteData() }),
      prisma.productImage.updateMany({
        where: { productId: id, deletedAt: null },
        data: softDeleteData(),
      }),
    ]);

    revalidateProductPaths(id);
    return successVoid();
  } catch (error: any) {
    return failure(error.message || "Ошибка при удалении товара");
  }
}

export async function restoreProduct(id: string): Promise<ActionResult<void>> {
  try {
    await requireAdmin();
    await prisma.product.update({ where: { id }, data: restoreData() });
    revalidateProductPaths(id);
    return successVoid();
  } catch (error: any) {
    return failure(error.message || "Ошибка при восстановлении");
  }
}

export async function toggleProductAvailability(
  id: string,
): Promise<ActionResult<void>> {
  try {
    await requireAdmin();
    const product = await prisma.product.findUnique({
      where: { id },
      select: { isAvailableForPurchase: true },
    });
    if (!product) return failure("Товар не найден");

    await prisma.product.update({
      where: { id },
      data: { isAvailableForPurchase: !product.isAvailableForPurchase },
    });

    revalidateProductPaths(id);
    return successVoid();
  } catch {
    return failure("Ошибка при изменении доступности товара");
  }
}
