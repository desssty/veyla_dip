// app/admin/categories/CategoryForm.tsx
"use client";

import { createCategory, updateCategory } from "@/actions/admin/categories";
import { useState } from "react";
import { Plus, Edit2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Category = {
  id: string;
  name: string;
};

export default function CategoryForm({ category }: { category?: Category }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const isEdit = !!category;

  const handleSubmit = async (formData: FormData) => {
    setIsLoading(true);
    setError("");

    const result = isEdit
      ? await updateCategory(formData)
      : await createCategory(formData);

    if (result.success) {
      setIsOpen(false);
      window.location.reload();
    } else {
      setError(result.error || "Произошла ошибка");
    }
    setIsLoading(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          variant={isEdit ? "ghost" : "default"}
          size={isEdit ? "sm" : "default"}
        >
          {isEdit ? (
            <>
              <Edit2 size={18} className="mr-2" />
              Редактировать
            </>
          ) : (
            <>
              <Plus size={18} className="mr-2" />
              Добавить категорию
            </>
          )}
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Редактировать категорию" : "Новая категория"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Измените название категории"
              : "Создайте новую основную категорию"}
          </DialogDescription>
        </DialogHeader>

        <form action={handleSubmit} className="space-y-6 py-2">
          {isEdit && <input type="hidden" name="id" value={category.id} />}

          <div className="space-y-2">
            <Label htmlFor="name">Название категории</Label>
            <Input
              id="name"
              name="name"
              defaultValue={category?.name}
              placeholder="Например: Платья"
              className="h-11"
              required
            />
          </div>

          {error && <p className="text-red-600 text-sm font-medium">{error}</p>}

          <div className="flex gap-3 pt-6">
            <Button
              type="button"
              variant="outline"
              className="flex-1 h-11"
              onClick={() => setIsOpen(false)}
            >
              Отмена
            </Button>
            <Button type="submit" className="flex-1 h-11" disabled={isLoading}>
              {isLoading
                ? "Сохранение..."
                : isEdit
                  ? "Сохранить изменения"
                  : "Создать категорию"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
