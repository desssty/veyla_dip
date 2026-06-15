// app/admin/products/ProductForm.tsx
"use client";

import { createProduct, updateProduct } from "@/actions/admin/products";
import { getSubcategoriesAdmin } from "@/actions/admin/subcategories";
import { getCollectionsAdmin } from "@/actions/admin/collections";
import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import Image from "next/image";
import { Upload, X, Save, ImagePlus } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type ProductImage = {
  id: string;
  url: string;
  order: number;
};

type Product = {
  id?: string;
  name: string;
  description: string;
  priceInCents: number;
  isAvailableForPurchase: boolean;
  subcategoryId: string;
  collectionId: string;
  images?: ProductImage[];
  subcategory?: { id: string; name: string; category?: { name: string } };
  collection?: { id: string; name: string };
};

type NewImage = {
  id: string;
  file: File;
  preview: string;
};

export default function ProductForm({ product }: { product?: Product }) {
  const isEdit = !!product;

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const [subcategories, setSubcategories] = useState<any[]>([]);
  const [collections, setCollections] = useState<any[]>([]);

  const [isAvailable, setIsAvailable] = useState(
    product?.isAvailableForPurchase ?? true,
  );

  // Существующие картинки (если редактируем)
  const [existing, setExisting] = useState<ProductImage[]>(
    product?.images ?? [],
  );

  // Новые добавленные файлы
  const [newImages, setNewImages] = useState<NewImage[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    Promise.all([getSubcategoriesAdmin(), getCollectionsAdmin()]).then(
      ([subsRes, colsRes]) => {
        if (subsRes.success) {
          // Только активные подкатегории
          setSubcategories(subsRes.data.filter((s: any) => !s.deletedAt));
        }
        if (colsRes.success) {
          setCollections(colsRes.data.filter((c: any) => !c.deletedAt));
        }
      },
    );
  }, []);

  function addFiles(files: FileList | File[]) {
    const arr = Array.from(files).filter((f) => f.type.startsWith("image/"));
    const validFiles = arr.filter((f) => f.size <= 5 * 1024 * 1024);

    if (validFiles.length !== arr.length) {
      setError("Некоторые файлы превышают 5 МБ и были пропущены");
    }

    const items: NewImage[] = validFiles.map((file) => ({
      id: crypto.randomUUID(),
      file,
      preview: URL.createObjectURL(file),
    }));

    setNewImages((prev) => [...prev, ...items]);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files) addFiles(e.target.files);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files) addFiles(e.dataTransfer.files);
  }

  function removeExisting(id: string) {
    setExisting((prev) => prev.filter((img) => img.id !== id));
  }

  function removeNew(id: string) {
    setNewImages((prev) => {
      const item = prev.find((i) => i.id === id);
      if (item) URL.revokeObjectURL(item.preview);
      return prev.filter((i) => i.id !== id);
    });
  }

  const totalImages = existing.length + newImages.length;

  const handleSubmit = async (formData: FormData) => {
    setError("");

    if (totalImages === 0) {
      setError("Добавьте хотя бы одну фотографию");
      return;
    }

    setIsLoading(true);

    // Преобразуем цену рубли → копейки
    const priceInRubles = formData.get("priceInCents");
    if (priceInRubles) {
      const priceInCents = Math.round(
        parseFloat(priceInRubles as string) * 100,
      );
      formData.set("priceInCents", priceInCents.toString());
    }

    // ID существующих картинок, которые оставляем
    existing.forEach((img) => {
      formData.append("keepImageIds", img.id);
    });

    // Файлы новых изображений
    newImages.forEach((item) => {
      formData.append(isEdit ? "newImages" : "images", item.file);
    });

    const result = isEdit
      ? await updateProduct(formData)
      : await createProduct(formData);

    if (result.success) {
      window.location.href = "/admin/products";
    } else {
      setError(result.error || "Ошибка при сохранении");
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardContent className="pt-6">
        <form action={handleSubmit} className="space-y-8">
          {isEdit && <input type="hidden" name="id" value={product.id} />}

          {/* Название */}
          <div className="space-y-2">
            <Label htmlFor="name">Название товара</Label>
            <Input
              id="name"
              name="name"
              defaultValue={product?.name}
              placeholder="Например: Вечернее платье"
              className="h-11"
              required
            />
          </div>

          {/* Описание */}
          <div className="space-y-2">
            <Label htmlFor="description">Описание</Label>
            <Textarea
              id="description"
              name="description"
              defaultValue={product?.description}
              placeholder="Подробное описание товара..."
              rows={5}
              required
            />
          </div>

          {/* Цена + Доступность */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="priceInCents">Цена (в рублях)</Label>
              <Input
                id="priceInCents"
                name="priceInCents"
                type="number"
                step="0.01"
                min="0"
                defaultValue={
                  product ? (product.priceInCents / 100).toFixed(2) : ""
                }
                placeholder="2990.00"
                required
              />
            </div>

            <div className="flex items-center gap-3 pt-8">
              <input
                type="hidden"
                name="isAvailableForPurchase"
                value={isAvailable ? "true" : "false"}
              />
              <Switch
                id="isAvailableForPurchase"
                checked={isAvailable}
                onCheckedChange={setIsAvailable}
              />
              <Label
                htmlFor="isAvailableForPurchase"
                className="cursor-pointer"
              >
                Товар доступен для покупки
              </Label>
            </div>
          </div>

          {/* Подкатегория и Коллекция */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label>Подкатегория</Label>
              <Select
                name="subcategoryId"
                defaultValue={product?.subcategoryId}
                required
              >
                <SelectTrigger className="h-11">
                  <SelectValue placeholder="Выберите подкатегорию" />
                </SelectTrigger>
                <SelectContent position="popper" className="max-h-60">
                  {subcategories.map((sub: any) => (
                    <SelectItem key={sub.id} value={sub.id}>
                      {sub.category?.name ? `${sub.category.name} → ` : ""}
                      {sub.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Коллекция</Label>
              <Select
                name="collectionId"
                defaultValue={product?.collectionId}
                required
              >
                <SelectTrigger className="h-11">
                  <SelectValue placeholder="Выберите коллекцию" />
                </SelectTrigger>
                <SelectContent position="popper" className="max-h-60">
                  {collections.map((col: any) => (
                    <SelectItem key={col.id} value={col.id}>
                      {col.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Изображения */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-base font-medium">
                Изображения товара{" "}
                <span className="text-muted-foreground text-sm font-normal">
                  ({totalImages} {totalImages === 1 ? "файл" : "файлов"})
                </span>
              </Label>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <ImagePlus size={16} className="mr-2" />
                Добавить фото
              </Button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileChange}
              className="hidden"
            />

            {/* Превью */}
            {totalImages > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {existing.map((img, idx) => (
                  <div
                    key={img.id}
                    className="relative aspect-square rounded-lg overflow-hidden border group bg-muted"
                  >
                    <Image
                      src={img.url}
                      alt={`Изображение ${idx + 1}`}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 50vw, 25vw"
                    />
                    <button
                      type="button"
                      onClick={() => removeExisting(img.id)}
                      className="absolute top-2 right-2 bg-black/70 hover:bg-black text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition"
                      aria-label="Удалить"
                    >
                      <X size={16} />
                    </button>
                    <div className="absolute bottom-2 left-2 bg-black/60 text-white text-[10px] uppercase px-2 py-0.5 rounded">
                      Сохранено
                    </div>
                  </div>
                ))}

                {newImages.map((img) => (
                  <div
                    key={img.id}
                    className="relative aspect-square rounded-lg overflow-hidden border group bg-muted"
                  >
                    <Image
                      src={img.preview}
                      alt="Новое изображение"
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 50vw, 25vw"
                    />
                    <button
                      type="button"
                      onClick={() => removeNew(img.id)}
                      className="absolute top-2 right-2 bg-black/70 hover:bg-black text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition"
                      aria-label="Удалить"
                    >
                      <X size={16} />
                    </button>
                    <div className="absolute bottom-2 left-2 bg-emerald-600/90 text-white text-[10px] uppercase px-2 py-0.5 rounded">
                      Новое
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Drop-зона */}
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition ${
                isDragging
                  ? "border-primary bg-primary/5"
                  : "border-muted-foreground/25 hover:border-muted-foreground/50"
              }`}
            >
              <Upload
                className="mx-auto h-10 w-10 text-muted-foreground mb-3"
                strokeWidth={1.5}
              />
              <p className="text-sm font-medium">Перетащите изображения сюда</p>
              <p className="text-xs text-muted-foreground mt-1">
                или нажмите, чтобы выбрать файлы
              </p>
              <p className="text-[10px] text-muted-foreground mt-3 uppercase tracking-wider">
                JPG, PNG, WEBP · до 5 МБ
              </p>
            </div>
          </div>

          {error && (
            <p className="text-red-600 bg-red-50 p-4 rounded-lg border border-red-200">
              {error}
            </p>
          )}

          <div className="flex gap-4 pt-6">
            <Button
              type="button"
              variant="outline"
              className="flex-1 h-12"
              onClick={() => window.history.back()}
            >
              Отмена
            </Button>
            <Button type="submit" className="flex-1 h-12" disabled={isLoading}>
              <Save className="mr-2" size={20} />
              {isLoading
                ? "Сохранение..."
                : isEdit
                  ? "Сохранить изменения"
                  : "Создать товар"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
