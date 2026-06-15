// app/admin/posts/PostRejectDialog.tsx
"use client";

import { rejectPost } from "@/actions/admin/posts";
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
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { XCircle } from "lucide-react";

export default function PostRejectDialog({ postId }: { postId: string }) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleReject = async () => {
    if (!reason.trim()) return;

    setIsLoading(true);
    setError("");

    const formData = new FormData();
    formData.append("id", postId);
    formData.append("reason", reason);

    const result = await rejectPost(formData);

    if (result.success) {
      setIsOpen(false);
      setReason("");
      router.refresh();
    } else {
      setError(result.error || "Ошибка при отклонении");
    }
    setIsLoading(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="destructive" className="w-full">
          <XCircle size={18} className="mr-2" />
          Отклонить
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Отклонить пост</DialogTitle>
          <DialogDescription>
            Укажите причину отклонения. Пользователь сможет увидеть её.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Причина отклонения</Label>
            <Textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Например: Изображение не соответствует тематике..."
              rows={4}
            />
          </div>

          {error && <p className="text-red-600 text-sm font-medium">{error}</p>}

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setIsOpen(false)}
              className="flex-1"
            >
              Отмена
            </Button>
            <Button
              variant="destructive"
              onClick={handleReject}
              disabled={!reason.trim() || isLoading}
              className="flex-1"
            >
              {isLoading ? "Отклоняем..." : "Отклонить пост"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
