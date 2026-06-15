// app/admin/products/page.tsx
import {
  getProductsAdmin,
  toggleProductAvailability,
  deleteProduct,
  restoreProduct,
} from "@/actions/admin/products";
import {
  Plus,
  Edit2,
  Trash2,
  Search,
  RotateCcw,
  ImageIcon,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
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

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    subcategoryId?: string;
    collectionId?: string;
  }>;
}) {
  const { q, subcategoryId, collectionId } = await searchParams;

  const result = await getProductsAdmin();
  const all = result.success ? result.data : [];

  // Локальная фильтрация (админ берёт ВСЕ товары)
  const products = all.filter((p: any) => {
    if (q && !p.name.toLowerCase().includes(q.toLowerCase())) return false;
    if (subcategoryId && p.subcategoryId !== subcategoryId) return false;
    if (collectionId && p.collectionId !== collectionId) return false;
    return true;
  });

  const activeCount = products.filter((p: any) => !p.deletedAt).length;
  const deletedCount = products.filter((p: any) => p.deletedAt).length;

  return (
    <div className="max-w-7xl mx-auto space-y-6 px-5">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Товары</h1>
          <p className="text-muted-foreground">Управление ассортиментом</p>
        </div>

        <div className="flex items-center gap-3">
          <form className="relative w-80">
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

          <Link href="/admin/products/new">
            <Button>
              <Plus size={18} className="mr-2" />
              Новый товар
            </Button>
          </Link>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Список товаров</CardTitle>
          <CardDescription>
            Найдено: {products.length} · Активных: {activeCount} · Удалённых:{" "}
            {deletedCount}
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className="rounded-lg border overflow-hidden">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-6 py-3 text-left">Товар</th>
                  <th className="px-6 py-3 text-left">Категория</th>
                  <th className="px-6 py-3 text-left">Коллекция</th>
                  <th className="px-6 py-3 text-right">Цена</th>
                  <th className="px-6 py-3 text-center">Доступность</th>
                  <th className="px-6 py-3 text-left">Статус</th>
                  <th className="px-6 py-3 text-right">Действия</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {products.map((product: any) => {
                  const isDeleted = !!product.deletedAt;
                  const firstImage = product.images?.[0]?.url ?? null;

                  return (
                    <tr
                      key={product.id}
                      className={`hover:bg-muted/50 ${
                        isDeleted ? "opacity-50" : ""
                      }`}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="relative w-12 h-12 bg-muted rounded-md overflow-hidden flex-shrink-0">
                            {firstImage ? (
                              <Image
                                src={firstImage}
                                alt={product.name}
                                fill
                                className="object-cover"
                                sizes="48px"
                              />
                            ) : (
                              <div className="flex items-center justify-center h-full">
                                <ImageIcon
                                  size={18}
                                  className="text-muted-foreground"
                                />
                              </div>
                            )}
                          </div>
                          <span className="font-medium">{product.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-muted-foreground text-sm">
                        {product.subcategory?.category?.name} →{" "}
                        {product.subcategory?.name}
                      </td>
                      <td className="px-6 py-4 text-muted-foreground text-sm">
                        {product.collection?.name || "—"}
                      </td>
                      <td className="px-6 py-4 text-right font-medium">
                        {(product.priceInCents / 100).toLocaleString("ru-RU")} ₽
                      </td>
                      <td className="px-6 py-4 text-center">
                        {isDeleted ? (
                          <span className="text-xs text-muted-foreground">
                            —
                          </span>
                        ) : (
                          <form
                            action={async () => {
                              "use server";
                              await toggleProductAvailability(product.id);
                              revalidatePath("/admin/products");
                            }}
                          >
                            <Button
                              type="submit"
                              variant={
                                product.isAvailableForPurchase
                                  ? "default"
                                  : "secondary"
                              }
                              size="sm"
                            >
                              {product.isAvailableForPurchase
                                ? "В продаже"
                                : "Скрыт"}
                            </Button>
                          </form>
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
                          {!isDeleted && (
                            <Link href={`/admin/products/${product.id}/edit`}>
                              <Button variant="ghost" size="sm">
                                <Edit2 size={18} />
                              </Button>
                            </Link>
                          )}

                          {isDeleted ? (
                            <form
                              action={async () => {
                                "use server";
                                await restoreProduct(product.id);
                                revalidatePath("/admin/products");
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
                                await deleteProduct(product.id);
                                revalidatePath("/admin/products");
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

                {products.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-16 text-center text-muted-foreground"
                    >
                      Товаров пока нет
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
