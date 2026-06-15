// app/login/_components/LoginClient.tsx
"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginClient() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);

    const result = await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirect: false,
    });

    if (!result?.ok) {
      setError("Неверный email или пароль");
      setLoading(false);
      return;
    }

    router.push("/");
    router.refresh();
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
            Вход
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6 sm:gap-7">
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
              autoComplete="current-password"
              className="w-full border-b border-black/20 bg-transparent py-2 text-sm sm:text-base focus:outline-none focus:border-black transition"
              placeholder="••••••••"
            />
          </div>

          {/* Ошибка */}
          {error && (
            <div className="border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-700 tracking-wide">
              {error}
            </div>
          )}

          {/* Кнопка */}
          <button
            type="submit"
            disabled={loading}
            className="mt-2 w-full bg-black text-white py-3 sm:py-4 uppercase tracking-[0.3em] text-[11px] sm:text-xs hover:opacity-80 transition disabled:opacity-50"
          >
            {loading ? "Загрузка..." : "Войти"}
          </button>
        </form>

        {/* Ссылка на регистрацию */}
        <div className="mt-10 sm:mt-12 text-center">
          <p className="text-[10px] sm:text-xs uppercase tracking-[0.3em] opacity-60">
            Нет аккаунта?
          </p>
          <Link
            href="/register"
            className="inline-block mt-3 text-xs sm:text-sm uppercase tracking-[0.3em] border-b border-black pb-1 hover:opacity-60 transition"
          >
            Зарегистрироваться
          </Link>
        </div>
      </div>
    </main>
  );
}
