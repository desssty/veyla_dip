// app/not-found.tsx
import Link from "next/link";
import { Home, Search, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main className="pt-20 md:pt-24 pb-10 px-4 sm:px-6 md:px-10 max-w-6xl mx-auto">
      <div className="min-h-[70vh] flex items-center">
        <div className="w-full border-t border-black/10 pt-8 sm:pt-10 md:pt-14">
          <div className="max-w-3xl space-y-6 sm:space-y-8">
            {/* Подпись */}
            <div className="space-y-3">
              <p className="text-[10px] sm:text-xs uppercase tracking-[0.3em] sm:tracking-[0.35em] opacity-40">
                404 / Page not found
              </p>

              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl uppercase tracking-[0.15em] sm:tracking-[0.2em] leading-tight">
                Страница
                <br />
                не найдена
              </h1>

              <p className="max-w-xl text-xs sm:text-sm md:text-base leading-6 sm:leading-7 opacity-60">
                Возможно, ссылка устарела, страница была удалена или адрес был
                введён с ошибкой.
              </p>
            </div>

            {/* Кнопки */}
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <Link
                href="/"
                className="flex items-center justify-center gap-2 px-5 sm:px-6 py-3 bg-black text-white uppercase tracking-wider text-[11px] sm:text-xs hover:opacity-80 transition"
              >
                <Home size={16} />
                На главную
              </Link>

              <Link
                href="/catalog"
                className="flex items-center justify-center gap-2 px-5 sm:px-6 py-3 border border-black/20 text-black uppercase tracking-wider text-[11px] sm:text-xs hover:bg-black/5 transition"
              >
                <Search size={16} />В каталог
              </Link>
            </div>

            {/* Доп. ссылка */}
            <div>
              <Link
                href="/"
                className="inline-flex items-center gap-2 text-[11px] sm:text-xs uppercase tracking-widest border-b pb-1 hover:opacity-60 transition"
              >
                <ArrowLeft size={14} />
                Вернуться назад
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
