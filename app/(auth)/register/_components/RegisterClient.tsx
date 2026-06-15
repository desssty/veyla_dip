// app/register/_components/RegisterClient.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { registerAction } from "@/actions/public/auth";

export default function RegisterClient() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [agreeError, setAgreeError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    setAgreeError(null);

    if (!agreed) {
      setAgreeError("Необходимо согласие на обработку персональных данных");
      return;
    }

    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const password = String(formData.get("password") || "");
    const passwordConfirm = String(formData.get("passwordConfirm") || "");

    if (password !== passwordConfirm) {
      setFieldErrors({ passwordConfirm: ["Пароли не совпадают"] });
      setLoading(false);
      return;
    }

    // Удаляем поля, которые action не ожидает
    formData.delete("passwordConfirm");
    formData.delete("agree");

    const result = await registerAction(formData);

    if (!result.success) {
      setError(result.error ?? null);
      setFieldErrors(result.fieldErrors ?? {});
      setLoading(false);
      return;
    }

    const signInResult = await signIn("credentials", {
      email: formData.get("email"),
      password,
      redirect: false,
    });

    if (signInResult?.ok) {
      router.push("/");
      router.refresh();
    } else {
      setError(
        "Регистрация прошла, но войти не удалось. Попробуйте войти вручную.",
      );
      setLoading(false);
    }
  }

  return (
    <main className="pt-24 sm:pt-28 md:pt-32 pb-16 px-5 sm:px-6 min-h-screen bg-white text-black">
      <div className="max-w-md mx-auto">
        {/* Заголовок */}
        <div className="text-center mb-10 sm:mb-14">
          <p className="text-[10px] sm:text-xs uppercase tracking-[0.4em] opacity-50 mb-3">
            Аккаунт
          </p>
          <h1 className="text-2xl sm:text-3xl uppercase tracking-[0.3em]">
            Регистрация
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6 sm:gap-7">
          {/* Имя */}
          <div className="flex flex-col gap-2">
            <label className="text-[10px] sm:text-xs uppercase tracking-[0.3em] opacity-60">
              Имя
            </label>
            <input
              name="name"
              type="text"
              required
              autoComplete="name"
              className="w-full border-b border-black/20 bg-transparent py-2 text-sm sm:text-base focus:outline-none focus:border-black transition"
              placeholder="Ваше имя"
            />
            {fieldErrors.name && (
              <p className="text-[11px] sm:text-xs text-red-600 tracking-wide mt-1">
                {fieldErrors.name[0]}
              </p>
            )}
          </div>

          {/* Email */}
          <div className="flex flex-col gap-2">
            <label className="text-[10px] sm:text-xs uppercase tracking-[0.3em] opacity-60">
              Email
            </label>
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              className="w-full border-b border-black/20 bg-transparent py-2 text-sm sm:text-base focus:outline-none focus:border-black transition"
              placeholder="example@mail.com"
            />
            {fieldErrors.email && (
              <p className="text-[11px] sm:text-xs text-red-600 tracking-wide mt-1">
                {fieldErrors.email[0]}
              </p>
            )}
          </div>

          {/* Пароль */}
          <div className="flex flex-col gap-2">
            <label className="text-[10px] sm:text-xs uppercase tracking-[0.3em] opacity-60">
              Пароль
            </label>
            <input
              name="password"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              className="w-full border-b border-black/20 bg-transparent py-2 text-sm sm:text-base focus:outline-none focus:border-black transition"
              placeholder="••••••••"
            />
            {fieldErrors.password && (
              <p className="text-[11px] sm:text-xs text-red-600 tracking-wide mt-1">
                {fieldErrors.password[0]}
              </p>
            )}
          </div>

          {/* Повтор пароля */}
          <div className="flex flex-col gap-2">
            <label className="text-[10px] sm:text-xs uppercase tracking-[0.3em] opacity-60">
              Повторите пароль
            </label>
            <input
              name="passwordConfirm"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              className="w-full border-b border-black/20 bg-transparent py-2 text-sm sm:text-base focus:outline-none focus:border-black transition"
              placeholder="••••••••"
            />
            {fieldErrors.passwordConfirm && (
              <p className="text-[11px] sm:text-xs text-red-600 tracking-wide mt-1">
                {fieldErrors.passwordConfirm[0]}
              </p>
            )}
          </div>

          {/* Согласие на обработку персональных данных */}
          <div className="flex flex-col gap-2 pt-2">
            <label className="flex items-start gap-3 cursor-pointer group">
              <input
                type="checkbox"
                name="agree"
                checked={agreed}
                onChange={(e) => {
                  setAgreed(e.target.checked);
                  if (e.target.checked) setAgreeError(null);
                }}
                className="mt-[3px] w-4 h-4 accent-black cursor-pointer flex-shrink-0"
              />
              <span className="text-[11px] sm:text-xs leading-relaxed tracking-wide opacity-70 group-hover:opacity-100 transition">
                Я даю согласие на{" "}
                <Link
                  href="/terms"
                  target="_blank"
                  className="underline hover:opacity-70 transition"
                >
                  обработку персональных данных
                </Link>{" "}
                в соответствии с пользовательским соглашением.
              </span>
            </label>
            {agreeError && (
              <p className="text-[11px] sm:text-xs text-red-600 tracking-wide pl-7">
                {agreeError}
              </p>
            )}
          </div>

          {/* Общая ошибка */}
          {error && (
            <div className="border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-700 tracking-wide">
              {error}
            </div>
          )}

          {/* Кнопка */}
          <button
            type="submit"
            disabled={loading || !agreed}
            className="mt-2 w-full bg-black text-white py-3 sm:py-4 uppercase tracking-[0.3em] text-[11px] sm:text-xs hover:opacity-80 transition disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {loading ? "Загрузка..." : "Зарегистрироваться"}
          </button>
        </form>

        {/* Ссылка на вход */}
        <div className="mt-10 sm:mt-12 text-center">
          <p className="text-[10px] sm:text-xs uppercase tracking-[0.3em] opacity-60">
            Уже есть аккаунт?
          </p>
          <Link
            href="/login"
            className="inline-block mt-3 text-xs sm:text-sm uppercase tracking-[0.3em] border-b border-black pb-1 hover:opacity-60 transition"
          >
            Войти
          </Link>
        </div>
      </div>
    </main>
  );
}
