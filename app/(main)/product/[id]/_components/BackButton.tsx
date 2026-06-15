"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";

type Props = {
  fallbackHref?: string;
};

export default function BackButton({ fallbackHref = "/" }: Props) {
  const router = useRouter();

  function handleBack() {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push(fallbackHref);
    }
  }

  return (
    <button
      type="button"
      onClick={handleBack}
      className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] border-b pb-1 opacity-70 hover:opacity-100 transition"
      aria-label="Вернуться назад"
    >
      <ChevronLeft className="w-4 h-4" />
      Назад
    </button>
  );
}
