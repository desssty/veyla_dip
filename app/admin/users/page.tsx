// app/admin/users/page.tsx
import { getUsers } from "@/actions/admin/users";
import UserEditDialog from "./UserEditDialog";
import UserDeleteButton from "./UserDeleteButton";
import UserRestoreButton from "./UserRestoreButton";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { Shield, User, MessageSquare, Heart, Trash2 } from "lucide-react";

export default async function AdminUsersPage() {
  const result = await getUsers();
  const users = result.success ? result.data : [];

  const activeCount = users.filter((u: any) => !u.deletedAt).length;
  const deletedCount = users.filter((u: any) => u.deletedAt).length;

  return (
    <div className="max-w-7xl mx-auto space-y-6 px-5">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Пользователи</h1>
          <p className="text-muted-foreground">Управление аккаунтами</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Список пользователей</CardTitle>
          <CardDescription>
            Активных: {activeCount} · Удалённых: {deletedCount}
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className="rounded-lg border overflow-hidden">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-6 py-3 text-left">Пользователь</th>
                  <th className="px-6 py-3 text-left">Роль</th>
                  <th className="px-6 py-3 text-left">Статус</th>
                  <th className="px-6 py-3 text-center">Посты</th>
                  <th className="px-6 py-3 text-center">Избранное</th>
                  <th className="px-6 py-3 text-left">Дата регистрации</th>
                  <th className="px-6 py-3 text-right">Действия</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {users.map((user: any) => {
                  const isDeleted = !!user.deletedAt;

                  return (
                    <tr
                      key={user.id}
                      className={`hover:bg-muted/50 ${
                        isDeleted ? "opacity-50" : ""
                      }`}
                    >
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-medium">
                            {user.name || "Без имени"}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {user.email}
                          </p>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <Badge
                          variant={
                            user.role === "ADMIN" ? "default" : "secondary"
                          }
                        >
                          {user.role === "ADMIN" ? (
                            <Shield size={16} className="mr-1" />
                          ) : (
                            <User size={16} className="mr-1" />
                          )}
                          {user.role === "ADMIN"
                            ? "Администратор"
                            : "Пользователь"}
                        </Badge>
                      </td>

                      <td className="px-6 py-4">
                        {isDeleted ? (
                          <Badge variant="destructive">
                            <Trash2 size={14} className="mr-1" />
                            Удалён
                          </Badge>
                        ) : (
                          <span className="inline-flex px-2 py-1 rounded-md text-xs bg-green-100 text-green-700">
                            Активен
                          </span>
                        )}
                      </td>

                      <td className="px-6 py-4 text-center">
                        <div className="inline-flex items-center gap-1">
                          <MessageSquare size={16} />
                          {user._count.posts}
                        </div>
                      </td>

                      <td className="px-6 py-4 text-center">
                        <div className="inline-flex items-center gap-1">
                          <Heart size={16} />
                          {user._count.favorites}
                        </div>
                      </td>

                      <td className="px-6 py-4 text-sm text-muted-foreground">
                        {format(new Date(user.createdAt), "dd MMMM yyyy", {
                          locale: ru,
                        })}
                      </td>

                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          {!isDeleted && <UserEditDialog user={user} />}

                          {isDeleted ? (
                            <UserRestoreButton userId={user.id} />
                          ) : (
                            <UserDeleteButton userId={user.id} />
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {users.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-16 text-center text-muted-foreground"
                    >
                      Пользователей пока нет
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
