// components/NavbarClient.tsx
"use client";

import Link from "next/link";
import { useState } from "react";
import { X, LogOut, User, Shield, ChevronDown, ChevronUp } from "lucide-react";
import { signOut } from "next-auth/react";

type Collection = { id: string; name: string };
type Category = { id: string; name: string };

type NavbarClientProps = {
  collections: Collection[];
  categories: Category[];
  userRole?: "USER" | "ADMIN";
  isLoggedIn: boolean;
};

export default function NavbarClient({
  collections,
  categories,
  userRole,
  isLoggedIn,
}: NavbarClientProps) {
  const [open, setOpen] = useState(false);
  const [showCatalog, setShowCatalog] = useState(false);
  const [showCollections, setShowCollections] = useState(false);
  const [showInfo, setShowInfo] = useState(false);

  const handleLogout = () => {
    signOut({ callbackUrl: "/" });
  };

  return (
    <>
      <header className="fixed top-0 left-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-black/5">
        <div className="flex items-center justify-between px-5 md:px-8 py-5 text-black">
          <Link
            href="/"
            className="font-logo text-2xl md:text-4xl tracking-[0.35em] uppercase leading-none hover:opacity-70 transition"
          >
            VEYLA
          </Link>

          <button
            type="button"
            onClick={() => setOpen(true)}
            className="relative p-2 cursor-pointer hover:opacity-70 transition"
          >
            <div className="flex flex-col gap-[6px] items-end">
              <span className="w-8 h-[1px] bg-black" />
              <span className="w-6 h-[1px] bg-black" />
            </div>
          </button>
        </div>
      </header>

      {/* Overlay */}
      <div
        onClick={() => setOpen(false)}
        className={`fixed inset-0 bg-black/50 z-40 transition ${open ? "opacity-100 visible" : "opacity-0 invisible pointer-events-none"}`}
      />

      {/* Меню */}
      <div
        className={`fixed top-0 right-0 h-full w-full sm:w-[420px] bg-black text-white z-50 transition-transform duration-300 overflow-y-auto ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <h2 className="text-sm uppercase tracking-[0.3em]">Меню</h2>
          <button onClick={() => setOpen(false)}>
            <X size={26} strokeWidth={1.5} />
          </button>
        </div>

        <nav className="flex flex-col p-6 pt-10 gap-8">
          {/* Админ / Профиль */}
          {isLoggedIn && (
            <>
              <div className="flex flex-col gap-4">
                {userRole === "ADMIN" ? (
                  <Link
                    href="/admin"
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2 text-green-400 uppercase tracking-wider hover:opacity-80 text-xl"
                  >
                    <Shield size={22} /> Панель администратора
                  </Link>
                ) : (
                  <Link
                    href="/profile"
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2 text-white uppercase tracking-wider hover:opacity-80 text-xl"
                  >
                    <User size={22} /> Профиль
                  </Link>
                )}
              </div>
              <div className="w-full h-px bg-white/20" />
            </>
          )}

          {/* КАТАЛОГ */}
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => setShowCatalog(!showCatalog)}
              className="text-2xl md:text-3xl uppercase tracking-[0.15em] hover:opacity-60 transition text-left flex justify-between items-center w-full"
            >
              КАТАЛОГ
              {showCatalog ? (
                <ChevronUp size={24} />
              ) : (
                <ChevronDown size={24} />
              )}
            </button>

            {showCatalog && (
              <div className="flex flex-col gap-3 mt-2 pl-4 border-l border-white/20">
                <Link
                  href="/catalog"
                  onClick={() => setOpen(false)}
                  className="text-lg uppercase tracking-[0.12em] hover:opacity-60 transition"
                >
                  Все товары
                </Link>

                {categories.map((category) => (
                  <Link
                    key={category.id}
                    href={`/catalog?categories=${category.id}`}
                    onClick={() => setOpen(false)}
                    className="block py-1 text-lg tracking-[0.08em] hover:opacity-80 transition"
                  >
                    {category.name}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="w-full h-px bg-white/20" />

          {/* КОЛЛЕКЦИИ */}
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => setShowCollections(!showCollections)}
              className="text-2xl md:text-3xl uppercase tracking-[0.15em] hover:opacity-60 transition text-left flex justify-between items-center w-full"
            >
              КОЛЛЕКЦИИ
              {showCollections ? (
                <ChevronUp size={24} />
              ) : (
                <ChevronDown size={24} />
              )}
            </button>

            {showCollections && (
              <div className="flex flex-col gap-3 mt-2 pl-4 border-l border-white/20">
                <Link
                  href="/collection"
                  onClick={() => setOpen(false)}
                  className="text-lg uppercase tracking-[0.12em] hover:opacity-60 transition"
                >
                  Все коллекции
                </Link>

                {collections.map((col) => (
                  <Link
                    key={col.id}
                    href={`/collection/${col.id}`}
                    onClick={() => setOpen(false)}
                    className="text-lg uppercase tracking-[0.12em] hover:opacity-60 transition"
                  >
                    {col.name}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="w-full h-px bg-white/20" />

          <Link
            href="/post"
            onClick={() => setOpen(false)}
            className="text-2xl md:text-3xl uppercase tracking-[0.15em] hover:opacity-60 transition"
          >
            Галерея Образов
          </Link>

          <div className="w-full h-px bg-white/20" />

          {/* ИНФОРМАЦИЯ */}
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => setShowInfo(!showInfo)}
              className="text-2xl md:text-3xl uppercase tracking-[0.15em] hover:opacity-60 transition text-left flex justify-between items-center w-full"
            >
              ИНФОРМАЦИЯ
              {showInfo ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
            </button>

            {showInfo && (
              <div className="flex flex-col gap-3 mt-2 pl-4 border-l border-white/20">
                <Link
                  href="/about"
                  onClick={() => setOpen(false)}
                  className="text-lg uppercase tracking-[0.12em] hover:opacity-60 transition"
                >
                  О нас
                </Link>
                <Link
                  href="/stores"
                  onClick={() => setOpen(false)}
                  className="text-lg uppercase tracking-[0.12em] hover:opacity-60 transition"
                >
                  Магазины
                </Link>
                <Link
                  href="/contacts"
                  onClick={() => setOpen(false)}
                  className="text-lg uppercase tracking-[0.12em] hover:opacity-60 transition"
                >
                  Контакты
                </Link>
                <Link
                  href="/terms"
                  onClick={() => setOpen(false)}
                  className="text-lg uppercase tracking-[0.12em] hover:opacity-60 transition"
                >
                  Соглашение
                </Link>
              </div>
            )}
          </div>

          {/* Авторизация */}
          <div className="mt-auto pt-8 border-t border-white/20">
            {isLoggedIn ? (
              <button
                onClick={() => {
                  handleLogout();
                  setOpen(false);
                }}
                className="flex items-center gap-2 text-red-400 uppercase tracking-wider hover:opacity-80 w-full text-left"
              >
                <LogOut size={20} /> Выйти
              </button>
            ) : (
              <div className="flex flex-col gap-4">
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="text-white uppercase tracking-wider hover:opacity-80"
                >
                  Войти
                </Link>
                <Link
                  href="/register"
                  onClick={() => setOpen(false)}
                  className="text-gray-400 uppercase tracking-wider hover:opacity-80"
                >
                  Регистрация
                </Link>
              </div>
            )}
          </div>
        </nav>
      </div>
    </>
  );
}
