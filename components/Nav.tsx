"use client";

import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";

export function Nav({ children }: { children: ReactNode }) {
  return <nav className="flex items-center bg-black px-4">{children}</nav>;
}

type NavLinkProps = {
  href: string;
  children: ReactNode;
};

export function NavLink({ href, children }: NavLinkProps) {
  const pathname = usePathname();

  const isActive =
    href === "/admin"
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      className={cn(
        "p-4 text-white transition-colors hover:bg-white/10 hover:text-white",
        isActive && "bg-white text-black",
      )}
    >
      {children}
    </Link>
  );
}
