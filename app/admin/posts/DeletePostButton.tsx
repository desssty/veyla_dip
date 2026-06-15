// app/admin/posts/DeletePostButton.tsx
"use client";

import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { deletePost } from "@/actions/admin/posts";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function DeletePostButton({ postId }: { postId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!confirm("Удалить пост? Его можно будет восстановить позднее.")) return;

    setLoading(true);
    const result = await deletePost(postId);

    if (result.success) {
      router.refresh();
    } else {
      alert(result.error || "Ошибка при удалении поста");
    }
    setLoading(false);
  };

  return (
    <Button
      onClick={handleDelete}
      disabled={loading}
      variant="destructive"
      size="sm"
      className="w-full flex items-center gap-2"
    >
      <Trash2 size={16} />
      {loading ? "Удаляем..." : "Удалить"}
    </Button>
  );
}
