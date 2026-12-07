"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useCart, selectCount } from "@/store/cart";
import ThemeToggle from "@/components/theme/ThemeToggle";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Нүүр" },
  { href: "/menu", label: "Меню" },
  { href: "/#about", label: "Бидний тухай" },
  { href: "/#contact", label: "Холбоо барих" },
];

export default function Header() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const count = useCart(selectCount);
  const authenticated = status === "authenticated";
  const isAdmin = session?.user?.role === "ADMIN";

  useEffect(() => setMounted(true), []);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  if (pathname.startsWith("/admin")) return null;

  return (
    <header className="nav-glass sticky top-0 z-40">
      <div className="wrap flex h-16 items-center justify-between lg:h-20">
        <Link href="/" className="font-serif text-[26px] font-medium tracking-tightish lg:text-[30px]">
          Үманомэ
        </Link>

        <nav className="hidden items-center gap-10 lg:flex" aria-label="Үндсэн цэс">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn("text-sm text-stone transition-colors hover:text-ink", pathname === l.href && "text-ink")}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-5">
          {authenticated ? (
            <>
              <Link href="/orders" className="hidden text-sm text-stone transition-colors hover:text-ink lg:block">
                Миний захиалга
              </Link>
              {isAdmin && (
                <Link href="/admin" className="hidden text-sm text-stone transition-colors hover:text-ink lg:block">
                  Админ
                </Link>
              )}
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="hidden text-sm text-stone transition-colors hover:text-ink lg:block"
              >
                Гарах
              </button>
            </>
          ) : (
            <Link href="/login" className="hidden text-sm text-stone transition-colors hover:text-ink lg:block">
              Нэвтрэх
            </Link>
          )}
          <ThemeToggle />
          <Link href="/cart" className="relative flex items-center gap-2 text-sm" aria-label="Сагс">
            <ShoppingBag size={20} strokeWidth={1.5} />
            <span className="hidden lg:inline">Сагс</span>
            {mounted && count > 0 && (
              <span className="absolute -right-2.5 -top-2 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-clay px-1 text-[11px] font-medium leading-none text-white lg:static">
                {count}
              </span>
            )}
          </Link>
          <button
            className="lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Цэс хаах" : "Цэс нээх"}
            aria-expanded={open}
          >
            {open ? <X size={22} strokeWidth={1.5} /> : <Menu size={22} strokeWidth={1.5} />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="fixed inset-x-0 bottom-0 top-16 bg-paper/95 backdrop-blur-xl lg:hidden" aria-label="Гар утасны цэс">
          <div className="wrap flex flex-col py-8">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="border-b border-line py-5 font-serif text-3xl">
                {l.label}
              </Link>
            ))}
            {authenticated ? (
              <>
                <Link href="/orders" className="border-b border-line py-5 font-serif text-3xl">
                  Миний захиалга
                </Link>
                {isAdmin && (
                  <Link href="/admin" className="border-b border-line py-5 font-serif text-3xl">
                    Админ
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="py-5 text-left font-serif text-3xl text-stone"
                >
                  Гарах
                </button>
              </>
            ) : (
              <Link href="/login" className="py-5 font-serif text-3xl text-stone">
                Нэвтрэх
              </Link>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
