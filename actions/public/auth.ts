// actions/public/auth.ts (опциональное усиление)
"use server";

import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";
import { z } from "zod";

const RegisterSchema = z
  .object({
    name: z.string().min(2, "Имя минимум 2 символа"),
    email: z.string().email("Неверный email"),
    password: z.string().min(6, "Пароль минимум 6 символов"),
    passwordConfirm: z.string().optional(), // если придёт — проверим
  })
  .refine(
    (data) =>
      data.passwordConfirm === undefined ||
      data.password === data.passwordConfirm,
    {
      message: "Пароли не совпадают",
      path: ["passwordConfirm"],
    },
  );

type ActionResult = {
  success: boolean;
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

export async function registerAction(
  formData: FormData,
): Promise<ActionResult> {
  const raw = {
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    passwordConfirm: formData.get("passwordConfirm") ?? undefined,
  };

  const parsed = RegisterSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { name, email, password } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    if (existing.deletedAt) {
      return {
        success: false,
        error: "Аккаунт с таким email удалён. Обратитесь к администратору",
      };
    }
    return {
      success: false,
      error: "Пользователь с таким email уже существует",
    };
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  await prisma.user.create({
    data: { name, email, password: hashedPassword },
  });

  return { success: true };
}
