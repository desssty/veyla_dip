// app/admin/posts/RestorePostButton.tsx
"use client";

import { Button } from "@/components/ui/button";
import { RotateCcw } from "lucide-react";
import { restorePost } from "@/actions/admin/user/posts";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function RestorePostButton({ postId }: { postId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleRestore = async () => {
    setLoading(true);
    const result = await restorePost(postId);

    if (result.success) {
      router.refresh();
    } else {
      alert(result.error || "Ошибка при восстановлении");
    }
    setLoading(false);
  };

  return (
    <Button
      onClick={handleRestore}
      disabled={loading}
      variant="outline"
      size="sm"
      className="w-full flex items-center gap-2 text-green-700 border-green-300 hover:bg-green-50"
    >
      <RotateCcw size={16} />
      {loading ? "Восстанавливаем..." : "Восстановить"}
    </Button>
  );
}
