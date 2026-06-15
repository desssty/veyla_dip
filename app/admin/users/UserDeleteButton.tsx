// app/admin/users/UserDeleteButton.tsx
"use client";

import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { softDeleteUser } from "@/actions/admin/users";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function UserDeleteButton({ userId }: { userId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!confirm("Удалить пользователя? Его можно будет восстановить.")) return;

    setLoading(true);
    const result = await softDeleteUser(userId);

    if (result.success) {
      router.refresh();
    } else {
      alert(result.error || "Ошибка при удалении");
    }
    setLoading(false);
  };

  return (
    <Button
      onClick={handleDelete}
      disabled={loading}
      variant="ghost"
      size="sm"
      className="text-red-600 hover:text-red-700 hover:bg-red-50"
    >
      <Trash2 size={16} />
    </Button>
  );
}
