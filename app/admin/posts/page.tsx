// app/admin/posts/page.tsx
import { getAllPostsForAdmin } from "@/actions/admin/posts";
import { approvePost } from "@/actions/admin/posts";
import { revalidatePath } from "next/cache";
import DeletePostButton from "./DeletePostButton";
import RestorePostButton from "./RestorePostButton";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import {
  CheckCircle,
  XCircle,
  Clock,
  User,
  Package,
  Trash2,
} from "lucide-react";
import PostRejectDialog from "./PostRejectDialog";

export default async function AdminPostsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const result = await getAllPostsForAdmin();
  const posts = result.success ? result.data : [];

  let filteredPosts = posts;
  if (status === "DELETED") {
    filteredPosts = posts.filter((p: any) => p.deletedAt);
  } else if (status && status !== "ALL") {
    filteredPosts = posts.filter(
      (p: any) => p.status === status && !p.deletedAt,
    );
  } else {
    // ALL по умолчанию — без удалённых
    filteredPosts = posts.filter((p: any) => !p.deletedAt);
  }

  const counts = {
    ALL: posts.filter((p: any) => !p.deletedAt).length,
    PENDING: posts.filter((p: any) => p.status === "PENDING" && !p.deletedAt)
      .length,
    APPROVED: posts.filter((p: any) => p.status === "APPROVED" && !p.deletedAt)
      .length,
    REJECTED: posts.filter((p: any) => p.status === "REJECTED" && !p.deletedAt)
      .length,
    DELETED: posts.filter((p: any) => p.deletedAt).length,
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 px-5">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Модерация постов</h1>
          <p className="text-muted-foreground">
            Управление пользовательским контентом
          </p>
        </div>
      </div>

      {/* Фильтры */}
      <div className="flex gap-2 flex-wrap">
        {(["ALL", "PENDING", "APPROVED", "REJECTED", "DELETED"] as const).map(
          (s) => (
            <a
              key={s}
              href={`/admin/posts${s === "ALL" ? "" : `?status=${s}`}`}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                (status || "ALL") === s
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted hover:bg-muted/80"
              }`}
            >
              {s === "ALL" && `Все (${counts.ALL})`}
              {s === "PENDING" && `На модерации (${counts.PENDING})`}
              {s === "APPROVED" && `Одобренные (${counts.APPROVED})`}
              {s === "REJECTED" && `Отклонённые (${counts.REJECTED})`}
              {s === "DELETED" && `Удалённые (${counts.DELETED})`}
            </a>
          ),
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Список постов</CardTitle>
          <CardDescription>Всего: {filteredPosts.length}</CardDescription>
        </CardHeader>

        <CardContent>
          <div className="space-y-4">
            {filteredPosts.map((post: any) => {
              const isDeleted = !!post.deletedAt;
              const productImage = post.product?.images?.[0]?.url ?? null;

              return (
                <div
                  key={post.id}
                  className={`flex gap-4 border rounded-xl p-4 hover:bg-muted/50 transition ${
                    isDeleted ? "opacity-50" : ""
                  }`}
                >
                  {/* Изображение поста */}
                  {post.imageUrl && (
                    <div className="relative w-28 h-28 rounded-lg overflow-hidden flex-shrink-0">
                      <Image
                        src={post.imageUrl}
                        alt={post.title}
                        fill
                        className="object-cover"
                        sizes="112px"
                      />
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="font-semibold text-lg leading-tight">
                          {post.title}
                        </h3>
                        {post.content && (
                          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                            {post.content}
                          </p>
                        )}
                        {post.rejectionReason && (
                          <p className="text-xs text-red-600 mt-2 bg-red-50 px-2 py-1 rounded">
                            Причина отклонения: {post.rejectionReason}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-col items-end gap-2 flex-shrink-0">
                        <Badge
                          variant={
                            post.status === "APPROVED"
                              ? "default"
                              : post.status === "REJECTED"
                                ? "destructive"
                                : "secondary"
                          }
                        >
                          {post.status === "PENDING" && (
                            <Clock className="mr-1" size={14} />
                          )}
                          {post.status === "APPROVED" && (
                            <CheckCircle className="mr-1" size={14} />
                          )}
                          {post.status === "REJECTED" && (
                            <XCircle className="mr-1" size={14} />
                          )}
                          {post.status === "APPROVED" && "Одобрено"}
                          {post.status === "PENDING" && "На модерации"}
                          {post.status === "REJECTED" && "Отклонено"}
                        </Badge>

                        {isDeleted && (
                          <Badge variant="destructive">
                            <Trash2 className="mr-1" size={14} />
                            Удалено
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground flex-wrap">
                      <div className="flex items-center gap-1">
                        <User size={14} />
                        {post.author.name || post.author.email}
                      </div>
                      {post.product && (
                        <div className="flex items-center gap-1">
                          <Package size={14} />
                          {post.product.name}
                          {productImage && (
                            <div className="relative w-6 h-6 ml-1 rounded overflow-hidden">
                              <Image
                                src={productImage}
                                alt={post.product.name}
                                fill
                                className="object-cover"
                                sizes="24px"
                              />
                            </div>
                          )}
                        </div>
                      )}
                      <span className="opacity-50">
                        {new Date(post.createdAt).toLocaleDateString("ru-RU")}
                      </span>
                    </div>
                  </div>

                  {/* Действия */}
                  <div className="flex flex-col gap-2 w-44">
                    {!isDeleted && post.status === "PENDING" && (
                      <>
                        <form
                          action={async () => {
                            "use server";
                            await approvePost(post.id);
                            revalidatePath("/admin/posts");
                          }}
                        >
                          <Button
                            type="submit"
                            className="w-full"
                            variant="default"
                          >
                            Одобрить
                          </Button>
                        </form>

                        <PostRejectDialog postId={post.id} />
                      </>
                    )}

                    {isDeleted ? (
                      <RestorePostButton postId={post.id} />
                    ) : (
                      <DeletePostButton postId={post.id} />
                    )}
                  </div>
                </div>
              );
            })}

            {filteredPosts.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                Постов в этой категории пока нет.
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
