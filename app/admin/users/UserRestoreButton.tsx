// app/admin/users/UserRestoreButton.tsx
"use client";

import { Button } from "@/components/ui/button";
import { RotateCcw } from "lucide-react";
import { restoreUser } from "@/actions/admin/users";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function UserRestoreButton({ userId }: { userId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleRestore = async () => {
    setLoading(true);
    const result = await restoreUser(userId);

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
      variant="ghost"
      size="sm"
      className="text-green-600 hover:text-green-700 hover:bg-green-50"
    >
      <RotateCcw size={16} />
    </Button>
  );
}
