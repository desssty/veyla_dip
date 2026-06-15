// actions/admin/categories.ts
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

// PUBLIC — без удалённых
export async function getCategories(q?: string): Promise<ActionResult<any[]>> {
  try {
    const categories = await prisma.category.findMany({
      where: {
        ...notDeleted,
        name: q ? { contains: q, mode: "insensitive" } : undefined,
      },
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: { subcategories: { where: { deletedAt: null } } },
        },
      },
    });
    return success(categories);
  } catch {
    return failure("Ошибка при получении категорий");
  }
}

// ADMIN — всё
export async function getCategoriesAdmin(): Promise<ActionResult<any[]>> {
  try {
    await requireAdmin();
    const categories = await prisma.category.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { subcategories: true } } },
    });
    return success(categories);
  } catch {
    return failure("Ошибка при получении категорий");
  }
}

export async function createCategory(
  formData: FormData,
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdmin();
    const name = getString(formData, "name");

    const existing = await prisma.category.findUnique({ where: { name } });
    if (existing) return failure("Категория с таким именем уже существует");

    const category = await prisma.category.create({ data: { name } });
    return success({ id: category.id });
  } catch (error: any) {
    return failure(error.message || "Ошибка при создании категории");
  }
}

export async function updateCategory(
  formData: FormData,
): Promise<ActionResult<void>> {
  try {
    await requireAdmin();
    const id = getString(formData, "id");
    const name = getString(formData, "name");

    const existing = await prisma.category.findFirst({
      where: { name, NOT: { id } },
    });
    if (existing) return failure("Категория с таким именем уже существует");

    await prisma.category.update({ where: { id }, data: { name } });
    return successVoid();
  } catch (error: any) {
    return failure(error.message || "Ошибка при обновлении категории");
  }
}

// Soft delete — для админа разрешено всегда
export async function deleteCategory(id: string): Promise<ActionResult<void>> {
  try {
    await requireAdmin();
    const cat = await prisma.category.findUnique({ where: { id } });
    if (!cat) return failure("Категория не найдена");

    await prisma.category.update({ where: { id }, data: softDeleteData() });
    return successVoid();
  } catch (error: any) {
    return failure(error.message || "Ошибка при удалении категории");
  }
}

export async function restoreCategory(id: string): Promise<ActionResult<void>> {
  try {
    await requireAdmin();
    await prisma.category.update({ where: { id }, data: restoreData() });
    return successVoid();
  } catch (error: any) {
    return failure(error.message || "Ошибка при восстановлении");
  }
}
