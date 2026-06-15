// app/admin/users/UserEditDialog.tsx
"use client";

import { updateUser } from "@/actions/admin/users";
import { useState } from "react";
import { useRouter } from "next/navigation";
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
import { Edit2 } from "lucide-react";

type User = {
  id: string;
  email: string;
  name: string | null;
  role: "USER" | "ADMIN";
};

export default function UserEditDialog({ user }: { user: User }) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [name, setName] = useState(user.name || "");
  const [role, setRole] = useState<"USER" | "ADMIN">(user.role);

  const handleSubmit = async () => {
    setIsLoading(true);
    setError("");

    const formData = new FormData();
    formData.append("id", user.id);
    formData.append("name", name.trim());
    formData.append("role", role);

    const result = await updateUser(formData);

    if (result.success) {
      setIsOpen(false);
      router.refresh();
    } else {
      setError(result.error || "Ошибка при сохранении");
    }
    setIsLoading(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Edit2 size={16} className="mr-2" />
          Редактировать
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Редактировать пользователя</DialogTitle>
          <DialogDescription>{user.email}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-2">
          <div className="space-y-2">
            <Label htmlFor="name">Имя пользователя</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Введите имя или оставьте пустым"
              className="h-11"
            />
          </div>

          <div className="space-y-2">
            <Label>Роль</Label>
            <Select
              value={role}
              onValueChange={(value: "USER" | "ADMIN") => setRole(value)}
            >
              <SelectTrigger className="h-11">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="USER">Пользователь</SelectItem>
                <SelectItem value="ADMIN">Администратор</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {error && (
            <p className="text-red-600 text-sm bg-red-50 p-3 rounded-lg border border-red-200">
              {error}
            </p>
          )}

          <div className="flex gap-3 pt-6">
            <Button
              type="button"
              variant="outline"
              className="flex-1 h-11"
              onClick={() => setIsOpen(false)}
            >
              Отмена
            </Button>
            <Button
              type="button"
              onClick={handleSubmit}
              className="flex-1 h-11"
              disabled={isLoading}
            >
              {isLoading ? "Сохранение..." : "Сохранить изменения"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
