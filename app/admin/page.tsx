import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { formatNumber } from "@/lib/formatters";
import Link from "next/link";
import { Button } from "@/components/ui/button";

async function getDashboardData() {
  const [
    activeProducts,
    inactiveProducts,
    collections,
    categories,
    subcategories,
    totalUsers,
    adminsCount,
    postsPending,
    postsApproved,
    postsRejected,
    totalPosts,
  ] = await Promise.all([
    // Товары
    prisma.product.count({ where: { isAvailableForPurchase: true } }),
    prisma.product.count({ where: { isAvailableForPurchase: false } }),

    // Коллекции
    prisma.collection.count(),

    // Категории
    prisma.category.count(),
    prisma.subcategory.count(),

    // Пользователи
    prisma.user.count(),
    prisma.user.count({ where: { role: "ADMIN" } }),

    // Посты
    prisma.post.count({ where: { status: "PENDING" } }),
    prisma.post.count({ where: { status: "APPROVED" } }),
    prisma.post.count({ where: { status: "REJECTED" } }),
    prisma.post.count(),
  ]);

  return {
    products: {
      active: activeProducts,
      inactive: inactiveProducts,
      total: activeProducts + inactiveProducts,
    },
    collections,
    categories: {
      main: categories,
      sub: subcategories,
    },
    users: {
      total: totalUsers,
      admins: adminsCount,
    },
    posts: {
      pending: postsPending,
      approved: postsApproved,
      rejected: postsRejected,
      total: totalPosts,
    },
  };
}

export default async function AdminDashboard() {
  const data = await getDashboardData();

  return (
    <div className="max-w-7xl mx-auto space-y-6 px-5">
      {/* === Первый ряд === */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <DashboardCard
          title="Товары"
          subtitle={`${formatNumber(data.products.inactive)} неактивных`}
          body={formatNumber(data.products.total)}
          footer={
            <Link href="/admin/products">
              <Button variant="outline" size="sm">
                Управлять
              </Button>
            </Link>
          }
        />

        <DashboardCard
          title="Коллекции"
          subtitle="Сезоны и подборки"
          body={formatNumber(data.collections)}
          footer={
            <Link href="/admin/collections">
              <Button variant="outline" size="sm">
                Редактировать
              </Button>
            </Link>
          }
        />

        <DashboardCard
          title="Пользователи"
          subtitle={`${formatNumber(data.users.admins)} администраторов`}
          body={formatNumber(data.users.total)}
        />

        <DashboardCard
          title="Категории"
          subtitle={`${formatNumber(data.categories.sub)} подкатегорий`}
          body={formatNumber(data.categories.main)}
          footer={
            <Link href="/admin/categories">
              <Button variant="outline" size="sm">
                Настроить
              </Button>
            </Link>
          }
        />
      </div>

      {/* === Модерация === */}
      <div>
        <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
          Модерация постов
          {data.posts.pending > 0 && (
            <span className="bg-red-500 text-white text-xs px-2.5 py-0.5 rounded-full">
              {data.posts.pending}
            </span>
          )}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="border-yellow-200 bg-yellow-50 dark:bg-yellow-950/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Ожидают проверки</CardTitle>
              <CardDescription>Новые посты пользователей</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">
                {formatNumber(data.posts.pending)}
              </p>
              {data.posts.pending > 0 && (
                <Link
                  href="/admin/posts"
                  className="text-sm text-yellow-700 hover:underline mt-2 inline-block"
                >
                  Перейти к модерации →
                </Link>
              )}
            </CardContent>
          </Card>

          <Card className="border-green-200 bg-green-50 dark:bg-green-950/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Одобренные</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">
                {formatNumber(data.posts.approved)}
              </p>
            </CardContent>
          </Card>

          <Card className="border-red-200 bg-red-50 dark:bg-red-950/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Отклонённые</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">
                {formatNumber(data.posts.rejected)}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* === Нижняя панель === */}
      <div className="flex items-center justify-between border-t pt-6 text-sm text-muted-foreground">
        <span>
          Всего постов: <strong>{formatNumber(data.posts.total)}</strong>
        </span>

        <div className="flex gap-3">
          <Link href="/admin/posts">
            <Button
              size="sm"
              variant={data.posts.pending > 0 ? "default" : "outline"}
            >
              {data.posts.pending > 0
                ? `Модерировать посты (${data.posts.pending})`
                : "Модерация постов"}
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

type DashboardCardProps = {
  title: string;
  subtitle: string;
  body: string;
  footer?: React.ReactNode;
};

function DashboardCard({ title, subtitle, body, footer }: DashboardCardProps) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{title}</CardTitle>
        <CardDescription>{subtitle}</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-3xl font-bold">{body}</p>
        {footer && <div className="mt-3">{footer}</div>}
      </CardContent>
    </Card>
  );
}
