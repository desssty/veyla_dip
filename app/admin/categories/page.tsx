// app/admin/categories/page.tsx
import {
  getCategoriesAdmin,
  deleteCategory,
  restoreCategory,
} from "@/actions/admin/categories";
import { Trash2, Search, RotateCcw } from "lucide-react";
import CategoryForm from "./CategoryForm";
import { revalidatePath } from "next/cache";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default async function AdminCategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const result = await getCategoriesAdmin();
  const allCategories = result.success ? result.data : [];

  // Фильтрация по поиску на сервере (т.к. админский запрос без q)
  const categories = q
    ? allCategories.filter((c: any) =>
        c.name.toLowerCase().includes(q.toLowerCase()),
      )
    : allCategories;

  return (
    <div className="max-w-7xl mx-auto space-y-6 px-5">
      {/* Заголовок + Поиск */}
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Категории</h1>
          <p className="text-muted-foreground">
            Управление основными категориями товаров
          </p>
        </div>

        <div className="flex items-center gap-3">
          <form className="relative w-full sm:w-80">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              size={18}
            />
            <Input
              name="q"
              placeholder="Поиск по названию..."
              defaultValue={q}
              className="pl-10"
            />
          </form>

          <CategoryForm />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Список категорий</CardTitle>
          <CardDescription>
            Найдено: <strong>{categories.length}</strong>
            {q && (
              <span className="text-muted-foreground">
                {" "}
                по запросу «<strong>{q}</strong>»
              </span>
            )}
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className="rounded-lg border overflow-hidden">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-medium">
                    Название категории
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-medium">
                    Подкатегорий
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-medium">
                    Статус
                  </th>
                  <th className="px-6 py-3 text-right text-sm font-medium">
                    Действия
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {categories.map((category: any) => {
                  const isDeleted = !!category.deletedAt;

                  return (
                    <tr
                      key={category.id}
                      className={`hover:bg-muted/50 transition-colors ${
                        isDeleted ? "opacity-50" : ""
                      }`}
                    >
                      <td className="px-6 py-4 font-medium">{category.name}</td>
                      <td className="px-6 py-4 text-muted-foreground">
                        {category._count.subcategories} шт.
                      </td>
                      <td className="px-6 py-4">
                        {isDeleted ? (
                          <span className="inline-flex px-2 py-1 rounded-md text-xs bg-red-100 text-red-700">
                            Удалено
                          </span>
                        ) : (
                          <span className="inline-flex px-2 py-1 rounded-md text-xs bg-green-100 text-green-700">
                            Активно
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          {!isDeleted && <CategoryForm category={category} />}

                          {isDeleted ? (
                            <form
                              action={async () => {
                                "use server";
                                await restoreCategory(category.id);
                                revalidatePath("/admin/categories");
                              }}
                            >
                              <Button
                                type="submit"
                                variant="ghost"
                                size="sm"
                                className="text-green-600 hover:text-green-700 hover:bg-green-50"
                              >
                                <RotateCcw size={18} />
                              </Button>
                            </form>
                          ) : (
                            <form
                              action={async () => {
                                "use server";
                                await deleteCategory(category.id);
                                revalidatePath("/admin/categories");
                              }}
                            >
                              <Button
                                type="submit"
                                variant="ghost"
                                size="sm"
                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                              >
                                <Trash2 size={18} />
                              </Button>
                            </form>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {categories.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-6 py-16 text-center text-muted-foreground"
                    >
                      {q
                        ? `Категорий по запросу "${q}" не найдено.`
                        : "Категорий пока нет. Добавьте первую."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
