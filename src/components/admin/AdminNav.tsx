"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import ThemeToggle from "@/components/theme/ThemeToggle";
import { cn } from "@/lib/utils";

const links = [
  { href: "/admin", label: "Самбар" },
  { href: "/admin/orders", label: "Захиалга" },
  { href: "/admin/foods", label: "Хоол" },
  { href: "/admin/categories", label: "Ангилал" },
  { href: "/admin/settings", label: "Сайт" },
];

export default function AdminNav({ name }: { name: string }) {
  const pathname = usePathname();

  return (
    <header className="nav-glass sticky top-0 z-40">
      <div className="wrap flex flex-wrap items-center gap-x-8 gap-y-3 py-4">
        <Link href="/admin" className="font-serif text-2xl">
          Үманомэ <span className="font-sans text-[13px] uppercase tracking-[0.14em] text-stone">админ</span>
        </Link>

        <nav className="flex flex-wrap items-center gap-5" aria-label="Админ цэс">
          {links.map((link) => {
            const active =
              link.href === "/admin" ? pathname === "/admin" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "text-sm transition-colors hover:text-ink",
                  active ? "text-ink underline decoration-clay decoration-1 underline-offset-[6px]" : "text-stone"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-4 text-sm">
          <span className="hidden text-stone sm:inline">{name}</span>
          <ThemeToggle />
          <Link href="/" className="text-stone transition-colors hover:text-ink">
            Сайт руу
          </Link>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/" })}
            className="text-stone transition-colors hover:text-ink"
          >
            Гарах
          </button>
        </div>
      </div>
    </header>
  );
}
