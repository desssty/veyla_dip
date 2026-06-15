// app/admin/collections/CollectionForm.tsx
"use client";

import {
  createCollection,
  updateCollection,
} from "@/actions/admin/collections";
import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import Image from "next/image";
import { Upload, X, Save, ImagePlus } from "lucide-react";

type CollectionImage = {
  id: string;
  url: string;
  order: number;
};

type Collection = {
  id?: string;
  name: string;
  description: string | null;
  images?: CollectionImage[];
};

type NewImage = {
  id: string; // временный локальный id
  file: File;
  preview: string;
};

export default function CollectionForm({
  collection,
}: {
  collection?: Collection;
}) {
  const isEdit = !!collection;

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Существующие картинки, которые НЕ удалены
  const [existing, setExisting] = useState<CollectionImage[]>(
    collection?.images ?? [],
  );

  // Новые добавленные файлы
  const [newImages, setNewImages] = useState<NewImage[]>([]);

  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

    // ID существующих картинок, которые оставляем
    existing.forEach((img) => {
      formData.append("keepImageIds", img.id);
    });

    // Файлы новых изображений
    newImages.forEach((item) => {
      // при создании action ожидает поле "images", при обновлении — "newImages"
      formData.append(isEdit ? "newImages" : "images", item.file);
    });

    const result = isEdit
      ? await updateCollection(formData)
      : await createCollection(formData);

    if (result.success) {
      window.location.href = "/admin/collections";
    } else {
      setError(result.error || "Ошибка при сохранении");
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardContent className="pt-6">
        <form action={handleSubmit} className="space-y-8">
          {isEdit && <input type="hidden" name="id" value={collection.id} />}

          {/* Название */}
          <div className="space-y-2">
            <Label htmlFor="name">Название коллекции</Label>
            <Input
              id="name"
              name="name"
              defaultValue={collection?.name}
              placeholder="Например: Летняя коллекция 2026"
              className="h-11"
              required
            />
          </div>

          {/* Описание */}
          <div className="space-y-2">
            <Label htmlFor="description">Описание коллекции</Label>
            <Textarea
              id="description"
              name="description"
              defaultValue={collection?.description || ""}
              placeholder="Опишите концепцию коллекции..."
              rows={4}
            />
          </div>

          {/* Изображения */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-base font-medium">
                Изображения коллекции{" "}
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

            {/* Сетка существующих + новых */}
            {totalImages > 0 ? (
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
                      aria-label="Удалить изображение"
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
            ) : null}

            {/* Зона drag & drop */}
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
            <p className="text-red-600 font-medium bg-red-50 p-4 rounded-lg border border-red-200">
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
                  : "Создать коллекцию"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
