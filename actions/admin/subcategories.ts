// actions/admin/subcategories.ts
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
import { softDeleteData, restoreData, notDeleted } from "@/lib/soft-delete";

// PUBLIC
export async function getSubcategories(
  q?: string,
): Promise<ActionResult<any[]>> {
  try {
    const subs = await prisma.subcategory.findMany({
      where: {
        ...notDeleted,
        category: { deletedAt: null },
        name: q ? { contains: q, mode: "insensitive" } : undefined,
      },
      include: { category: true },
      orderBy: { name: "asc" },
    });
    return success(subs);
  } catch {
    return failure("Ошибка при получении подкатегорий");
  }
}

// ADMIN — всё, включая удалённые
export async function getSubcategoriesAdmin(): Promise<ActionResult<any[]>> {
  try {
    await requireAdmin();
    const subs = await prisma.subcategory.findMany({
      include: { category: true },
      orderBy: { name: "asc" },
    });
    return success(subs);
  } catch {
    return failure("Ошибка при получении подкатегорий");
  }
}

export async function createSubcategory(
  formData: FormData,
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdmin();
    const name = getString(formData, "name");
    const categoryId = getString(formData, "categoryId");

    const existing = await prisma.subcategory.findUnique({
      where: { name_categoryId: { name, categoryId } },
    });
    if (existing)
      return failure(
        "Подкатегория с таким именем уже существует в этой категории",
      );

    const sub = await prisma.subcategory.create({
      data: { name, categoryId },
    });
    return success({ id: sub.id });
  } catch (error: any) {
    return failure(error.message || "Ошибка при создании подкатегории");
  }
}

export async function updateSubcategory(
  formData: FormData,
): Promise<ActionResult<void>> {
  try {
    await requireAdmin();
    const id = getString(formData, "id");
    const name = getString(formData, "name");
    const categoryId = getString(formData, "categoryId");

    const existing = await prisma.subcategory.findFirst({
      where: { name, categoryId, NOT: { id } },
    });
    if (existing)
      return failure("Такая подкатегория уже существует в этой категории");

    await prisma.subcategory.update({
      where: { id },
      data: { name, categoryId },
    });
    return successVoid();
  } catch (error: any) {
    return failure(error.message || "Ошибка при обновлении подкатегории");
  }
}

export async function deleteSubcategory(
  id: string,
): Promise<ActionResult<void>> {
  try {
    await requireAdmin();
    const sub = await prisma.subcategory.findUnique({ where: { id } });
    if (!sub) return failure("Подкатегория не найдена");

    await prisma.subcategory.update({ where: { id }, data: softDeleteData() });
    return successVoid();
  } catch (error: any) {
    return failure(error.message || "Ошибка при удалении подкатегории");
  }
}

export async function restoreSubcategory(
  id: string,
): Promise<ActionResult<void>> {
  try {
    await requireAdmin();
    await prisma.subcategory.update({ where: { id }, data: restoreData() });
    return successVoid();
  } catch (error: any) {
    return failure(error.message || "Ошибка при восстановлении");
  }
}
