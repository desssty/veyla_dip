// actions/admin/users.ts
"use server";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-guards";
import {
  success,
  successVoid,
  failure,
  ActionResult,
} from "@/lib/action-result";
import { getString, getStringOrNull } from "@/lib/form-helpers";
import { softDeleteData, restoreData } from "@/lib/soft-delete";

// Все пользователи (включая удалённых — для админа)
export async function getUsers(): Promise<ActionResult<any[]>> {
  try {
    await requireAdmin();

    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        deletedAt: true,
        _count: { select: { posts: true, favorites: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return success(users);
  } catch {
    return failure("Ошибка при получении пользователей");
  }
}

export async function getUserById(id: string): Promise<ActionResult<any>> {
  try {
    await requireAdmin();

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        deletedAt: true,
      },
    });

    if (!user) return failure("Пользователь не найден");
    return success(user);
  } catch {
    return failure("Ошибка при получении пользователя");
  }
}

export async function changeUserRole(
  userId: string,
  newRole: "USER" | "ADMIN",
): Promise<ActionResult<void>> {
  try {
    await requireAdmin();

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return failure("Пользователь не найден");

    if (newRole === "USER" && user.role === "ADMIN") {
      const adminCount = await prisma.user.count({
        where: { role: "ADMIN", deletedAt: null },
      });
      if (adminCount === 1) {
        return failure("Нельзя снять роль администратора с последнего админа");
      }
    }

    await prisma.user.update({
      where: { id: userId },
      data: { role: newRole },
    });

    return successVoid();
  } catch (error: any) {
    return failure(error.message || "Ошибка при смене роли");
  }
}

export async function updateUser(
  formData: FormData,
): Promise<ActionResult<void>> {
  try {
    await requireAdmin();

    const id = getString(formData, "id");
    const name = getStringOrNull(formData, "name");
    const role = getString(formData, "role") as "USER" | "ADMIN";

    if (role === "USER") {
      const current = await prisma.user.findUnique({ where: { id } });
      if (current?.role === "ADMIN") {
        const adminCount = await prisma.user.count({
          where: { role: "ADMIN", deletedAt: null },
        });
        if (adminCount === 1) {
          return failure(
            "Нельзя снять роль администратора с последнего админа",
          );
        }
      }
    }

    await prisma.user.update({
      where: { id },
      data: { name: name || null, role },
    });

    return successVoid();
  } catch (error: any) {
    return failure(error.message || "Ошибка при обновлении пользователя");
  }
}

// Soft delete
export async function softDeleteUser(id: string): Promise<ActionResult<void>> {
  try {
    await requireAdmin();

    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) return failure("Пользователь не найден");

    if (user.role === "ADMIN") {
      const adminCount = await prisma.user.count({
        where: { role: "ADMIN", deletedAt: null },
      });
      if (adminCount === 1) return failure("Нельзя удалить последнего админа");
    }

    await prisma.user.update({ where: { id }, data: softDeleteData() });
    return successVoid();
  } catch (error: any) {
    return failure(error.message || "Ошибка при удалении пользователя");
  }
}

export async function restoreUser(id: string): Promise<ActionResult<void>> {
  try {
    await requireAdmin();
    await prisma.user.update({ where: { id }, data: restoreData() });
    return successVoid();
  } catch (error: any) {
    return failure(error.message || "Ошибка при восстановлении");
  }
}
