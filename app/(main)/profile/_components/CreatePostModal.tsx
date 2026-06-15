// app/profile/_components/CreatePostModal.tsx
"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { X, Upload, Search, Check, Trash2 } from "lucide-react";
import { createPost } from "@/actions/user/posts";
import { getProducts } from "@/actions/admin/products";

type Product = {
  id: string;
  name: string;
  thumbnail: string | null;
};

type Props = {
  onClose: () => void;
  onSuccess: (post: any) => void;
};

export default function CreatePostModal({ onClose, onSuccess }: Props) {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searching, setSearching] = useState(false);

  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  /* ───── Дебаунс-поиск товаров ───── */
  useEffect(() => {
    if (!searchQuery.trim()) {
      setProducts([]);
      return;
    }

    const timer = setTimeout(async () => {
      setSearching(true);

      const result = await getProducts(searchQuery);

      if (result.success) {
        const mapped: Product[] = result.data.map((p: any) => ({
          id: p.id,
          name: p.name,
          thumbnail: p.images?.[0]?.url ?? null,
        }));
        setProducts(mapped);
      }

      setSearching(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  /* ───── Обработка файла ───── */
  function processFile(file: File) {
    if (!file.type.startsWith("image/")) {
      setFormError("Можно загружать только изображения");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setFormError("Размер изображения не должен превышать 5 МБ");
      return;
    }

    setFormError(null);
    setImage(file);
    const reader = new FileReader();
    reader.onload = (ev) => setImagePreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  }

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  }

  function removeImage() {
    setImage(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  /* ───── Сабмит ───── */
  async function handleSubmit() {
    setFormError(null);

    if (!selectedProduct) {
      setFormError("Пожалуйста, выберите товар");
      return;
    }

    if (!image) {
      setFormError("Пожалуйста, добавьте фотографию");
      return;
    }

    setLoading(true);

    const formData = new FormData();
    formData.append("title", selectedProduct.name);
    formData.append("imageUrl", image);
    formData.append("productId", selectedProduct.id);

    const result = await createPost(formData);

    if (result.success) {
      onSuccess({
        id: result.data.id,
        imageUrl: imagePreview,
        product: {
          id: selectedProduct.id,
          name: selectedProduct.name,
          images: [],
        },
        status: "PENDING",
        createdAt: new Date(),
      });
    } else {
      setFormError(result.error || "Не удалось создать пост");
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-lg rounded-lg overflow-hidden max-h-[92vh] flex flex-col"
      >
        {/* ─── HEADER ─── */}
        <div className="flex items-center justify-between p-5 sm:p-6 border-b border-black/10 flex-shrink-0">
          <h2 className="text-sm uppercase tracking-[0.3em]">Новый пост</h2>
          <button
            onClick={onClose}
            className="p-1 hover:opacity-60 transition"
            aria-label="Закрыть"
          >
            <X size={22} />
          </button>
        </div>

        {/* ─── СОДЕРЖИМОЕ ─── */}
        <div className="p-5 sm:p-6 space-y-6 overflow-y-auto">
          {/* ── ВЫБОР ТОВАРА ── */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-[11px] sm:text-xs uppercase tracking-[0.2em] opacity-70">
                Товар <span className="text-red-500">*</span>
              </label>
              {selectedProduct && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedProduct(null);
                    setSearchQuery("");
                  }}
                  className="text-[10px] uppercase tracking-wider opacity-60 hover:opacity-100 transition"
                >
                  Сбросить
                </button>
              )}
            </div>

            {selectedProduct ? (
              /* ── ВЫБРАННЫЙ ТОВАР ── */
              <div className="flex items-center justify-between gap-3 p-3 bg-black text-white">
                <div className="flex items-center gap-3 min-w-0">
                  {/* Миниатюра выбранного товара */}
                  <div className="relative w-10 h-10 flex-shrink-0 bg-white/10 overflow-hidden">
                    {selectedProduct.thumbnail ? (
                      <Image
                        src={selectedProduct.thumbnail}
                        alt={selectedProduct.name}
                        fill
                        className="object-cover"
                        sizes="40px"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[9px] text-white/40">
                        —
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 min-w-0">
                    <Check size={16} className="flex-shrink-0 opacity-70" />
                    <p className="text-sm truncate">{selectedProduct.name}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedProduct(null)}
                  aria-label="Снять выбор"
                  className="opacity-70 hover:opacity-100 transition flex-shrink-0"
                >
                  <X size={18} />
                </button>
              </div>
            ) : (
              /* ── ПОИСК ── */
              <>
                <div className="relative">
                  <Search
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 opacity-40"
                  />
                  <input
                    type="text"
                    placeholder="Начните вводить название..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 border border-black/15 text-sm focus:outline-none focus:border-black transition"
                    autoFocus
                  />
                </div>

                {/* ── СПИСОК ТОВАРОВ ── */}
                {searching && (
                  <p className="text-xs opacity-50 text-center py-3">
                    Загружаем...
                  </p>
                )}

                {!searching && products.length > 0 && (
                  <div className="border border-black/10 max-h-52 overflow-y-auto">
                    {products.map((product) => (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => {
                          setSelectedProduct(product);
                          setSearchQuery("");
                          setProducts([]);
                        }}
                        className="w-full text-left px-3 py-2.5 hover:bg-black/5 transition border-b border-black/5 last:border-b-0 flex items-center gap-3"
                      >
                        {/* Миниатюра в списке */}
                        <div className="relative w-9 h-9 flex-shrink-0 bg-neutral-100 overflow-hidden">
                          {product.thumbnail ? (
                            <Image
                              src={product.thumbnail}
                              alt={product.name}
                              fill
                              className="object-cover"
                              sizes="36px"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[9px] text-neutral-400">
                              —
                            </div>
                          )}
                        </div>

                        <span className="text-sm truncate">{product.name}</span>
                      </button>
                    ))}
                  </div>
                )}

                {!searching && searchQuery.trim() && products.length === 0 && (
                  <p className="text-xs opacity-50 text-center py-3">
                    Ничего не найдено
                  </p>
                )}

                {!searchQuery.trim() && (
                  <p className="text-[11px] opacity-50 text-center py-2">
                    Поиск среди товаров
                  </p>
                )}
              </>
            )}
          </section>

          {/* ── ЗАГРУЗКА ФОТО ── */}
          <section className="space-y-3">
            <label className="block text-[11px] sm:text-xs uppercase tracking-[0.2em] opacity-70">
              Фотография <span className="text-red-500">*</span>
            </label>

            {imagePreview ? (
              <div className="relative w-full aspect-[4/5] bg-gray-50 border border-black/10 overflow-hidden">
                <Image
                  src={imagePreview}
                  alt="Превью"
                  fill
                  className="object-contain"
                  sizes="(max-width: 768px) 90vw, 500px"
                />
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute top-3 right-3 flex items-center gap-1.5 px-3 py-2 bg-white/95 backdrop-blur text-xs uppercase tracking-wider hover:bg-white transition"
                >
                  <Trash2 size={14} />
                  Удалить
                </button>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-lg p-8 sm:p-10 text-center cursor-pointer transition ${
                  isDragging
                    ? "border-black bg-black/5"
                    : "border-black/20 hover:border-black/50"
                }`}
              >
                <Upload
                  size={28}
                  className="mx-auto opacity-50 mb-3"
                  strokeWidth={1.5}
                />
                <p className="text-sm mb-1">Нажмите, чтобы выбрать файл</p>
                <p className="text-[11px] opacity-50">
                  или перетащите изображение сюда
                </p>
                <p className="text-[10px] opacity-40 mt-3 uppercase tracking-wider">
                  JPG, PNG, WEBP · до 5 МБ
                </p>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
            />
          </section>

          {/* ── ОШИБКА ── */}
          {formError && (
            <div className="border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-700 tracking-wide">
              {formError}
            </div>
          )}
        </div>

        {/* ─── FOOTER ─── */}
        <div className="border-t border-black/10 p-5 sm:p-6 flex gap-3 flex-shrink-0">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="flex-1 py-3 border border-black/20 text-xs uppercase tracking-[0.2em] hover:bg-black/5 transition disabled:opacity-50"
          >
            Отмена
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading || !selectedProduct || !image}
            className="flex-1 py-3 bg-black text-white text-xs uppercase tracking-[0.2em] hover:opacity-80 transition disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {loading ? "Публикуем..." : "Опубликовать"}
          </button>
        </div>
      </div>
    </div>
  );
}
