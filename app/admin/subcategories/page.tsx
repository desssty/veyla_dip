// app/admin/subcategories/page.tsx
import {
  getSubcategoriesAdmin,
  deleteSubcategory,
  restoreSubcategory,
} from "@/actions/admin/subcategories";
import { Trash2, Search, RotateCcw } from "lucide-react";
import SubcategoryForm from "./SubcategoryForm";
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

export default async function AdminSubcategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const result = await getSubcategoriesAdmin();
  const all = result.success ? result.data : [];

  const subcategories = q
    ? all.filter((s: any) => s.name.toLowerCase().includes(q.toLowerCase()))
    : all;

  return (
    <div className="max-w-7xl mx-auto space-y-6 px-5">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Подкатегории</h1>
          <p className="text-muted-foreground">
            Управление подкатегориями товаров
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

          <SubcategoryForm />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Список подкатегорий</CardTitle>
          <CardDescription>
            Найдено: <strong>{subcategories.length}</strong>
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
                    Название подкатегории
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-medium">
                    Основная категория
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
                {subcategories.map((sub: any) => {
                  const isDeleted = !!sub.deletedAt;
                  const categoryDeleted = !!sub.category?.deletedAt;

                  return (
                    <tr
                      key={sub.id}
                      className={`hover:bg-muted/50 transition-colors ${
                        isDeleted ? "opacity-50" : ""
                      }`}
                    >
                      <td className="px-6 py-4 font-medium">{sub.name}</td>
                      <td className="px-6 py-4 text-muted-foreground">
                        {sub.category?.name}
                        {categoryDeleted && (
                          <span className="ml-2 text-xs text-red-600">
                            (категория удалена)
                          </span>
                        )}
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
                          {!isDeleted && <SubcategoryForm subcategory={sub} />}

                          {isDeleted ? (
                            <form
                              action={async () => {
                                "use server";
                                await restoreSubcategory(sub.id);
                                revalidatePath("/admin/subcategories");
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
                                await deleteSubcategory(sub.id);
                                revalidatePath("/admin/subcategories");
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

                {subcategories.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-6 py-16 text-center text-muted-foreground"
                    >
                      {q
                        ? `Подкатегорий по запросу "${q}" не найдено.`
                        : "Подкатегорий пока нет. Добавьте первую."}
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
