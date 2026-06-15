// app/admin/subcategories/SubcategoryForm.tsx
"use client";

import {
  createSubcategory,
  updateSubcategory,
} from "@/actions/admin/subcategories";
import { useState, useEffect } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getCategoriesAdmin } from "@/actions/admin/categories";

type Subcategory = {
  id: string;
  name: string;
  categoryId: string;
  category: { id: string; name: string };
};

export default function SubcategoryForm({
  subcategory,
}: {
  subcategory?: Subcategory;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("");

  const isEdit = !!subcategory;

  useEffect(() => {
    if (isOpen) {
      getCategoriesAdmin().then((result) => {
        if (result.success) {
          // Только активные категории (deletedAt === null)
          const active = result.data.filter((c: any) => !c.deletedAt);
          setCategories(active);

          if (isEdit && subcategory?.categoryId) {
            setSelectedCategory(subcategory.categoryId);
          } else {
            setSelectedCategory("");
          }
        }
      });
    }
  }, [isOpen, isEdit, subcategory]);

  const handleSubmit = async (formData: FormData) => {
    setIsLoading(true);
    setError("");

    const result = isEdit
      ? await updateSubcategory(formData)
      : await createSubcategory(formData);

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
              Добавить подкатегорию
            </>
          )}
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Редактировать подкатегорию" : "Новая подкатегория"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Измените данные подкатегории"
              : "Создайте новую подкатегорию"}
          </DialogDescription>
        </DialogHeader>

        <form action={handleSubmit} className="space-y-6 py-2">
          {isEdit && <input type="hidden" name="id" value={subcategory.id} />}

          <div className="space-y-2">
            <Label htmlFor="name">Название подкатегории</Label>
            <Input
              id="name"
              name="name"
              defaultValue={subcategory?.name}
              placeholder="Например: Вечерние платья"
              className="h-11"
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Основная категория</Label>
            <Select
              name="categoryId"
              value={selectedCategory}
              onValueChange={setSelectedCategory}
              required
            >
              <SelectTrigger className="h-11">
                <SelectValue placeholder="Выберите основную категорию" />
              </SelectTrigger>
              <SelectContent position="popper" className="max-h-60">
                {categories.map((cat: any) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
                  : "Создать подкатегорию"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
