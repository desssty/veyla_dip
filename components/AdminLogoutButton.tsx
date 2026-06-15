"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";

export default function AdminLogoutButton() {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/" })}
      className="ml-auto flex items-center gap-2 whitespace-nowrap p-4 text-red-400 transition-colors hover:bg-white/10 hover:text-red-300"
    >
      <LogOut size={18} />
      Выйти
    </button>
  );
}
