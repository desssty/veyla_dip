// app/admin/collections/page.tsx
import {
  getCollectionsAdmin,
  deleteCollection,
  restoreCollection,
} from "@/actions/admin/collections";
import {
  Plus,
  Edit2,
  Trash2,
  Search,
  ImageIcon,
  RotateCcw,
} from "lucide-react";
import Link from "next/link";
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

export default async function AdminCollectionsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const result = await getCollectionsAdmin();
  const all = result.success ? result.data : [];

  const collections = q
    ? all.filter((c: any) => c.name.toLowerCase().includes(q.toLowerCase()))
    : all;

  return (
    <div className="max-w-7xl mx-auto space-y-6 px-5">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Коллекции</h1>
          <p className="text-muted-foreground">
            Сезонные подборки и специальные коллекции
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

          <Link href="/admin/collections/new">
            <Button>
              <Plus size={18} className="mr-2" />
              Новая коллекция
            </Button>
          </Link>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Список коллекций</CardTitle>
          <CardDescription>
            Найдено: <strong>{collections.length}</strong>
            {q && (
              <span>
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
                  <th className="px-6 py-3 text-left">Коллекция</th>
                  <th className="px-6 py-3 text-left">Описание</th>
                  <th className="px-6 py-3 text-center">Изображений</th>
                  <th className="px-6 py-3 text-left">Статус</th>
                  <th className="px-6 py-3 text-right">Действия</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {collections.map((collection: any) => {
                  const isDeleted = !!collection.deletedAt;

                  // Считаем только активные картинки
                  const imageCount = (collection.images || []).filter(
                    (img: any) => !img.deletedAt,
                  ).length;

                  return (
                    <tr
                      key={collection.id}
                      className={`hover:bg-muted/50 ${
                        isDeleted ? "opacity-50" : ""
                      }`}
                    >
                      <td className="px-6 py-4 font-medium">
                        {collection.name}
                      </td>
                      <td className="px-6 py-4 text-muted-foreground line-clamp-1 max-w-md">
                        {collection.description || "—"}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="inline-flex items-center gap-1 bg-muted px-2.5 py-1 rounded-md">
                          <ImageIcon size={16} />
                          <span>{imageCount}</span>
                        </div>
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
                          {!isDeleted && (
                            <Link
                              href={`/admin/collections/${collection.id}/edit`}
                            >
                              <Button variant="ghost" size="sm">
                                <Edit2 size={18} />
                              </Button>
                            </Link>
                          )}

                          {isDeleted ? (
                            <form
                              action={async () => {
                                "use server";
                                await restoreCollection(collection.id);
                                revalidatePath("/admin/collections");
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
                                await deleteCollection(collection.id);
                                revalidatePath("/admin/collections");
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

                {collections.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-16 text-center text-muted-foreground"
                    >
                      {q
                        ? `Коллекций по запросу "${q}" не найдено.`
                        : "Коллекций пока нет."}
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
