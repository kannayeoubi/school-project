"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  return (
    <footer id="contact" className="mt-16 px-5 pb-8 sm:px-8 lg:px-12">
      <div className="glass mx-auto w-full max-w-page p-8 lg:p-10">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-serif text-3xl">Үманомэ</p>
            <p className="mt-4 text-stone">Улирлын шинэхэн түүхий эд, нямбай гар ажиллагаа.</p>
          </div>
          <dl className="grid gap-8 text-sm sm:grid-cols-3 md:col-span-7">
            <div>
              <dt className="text-stone">Хаяг</dt>
              <dd className="mt-2">Улаанбаатар, Сүхбаатар дүүрэг,<br />Энхтайваны өргөн чөлөө</dd>
            </div>
            <div>
              <dt className="text-stone">Холбоо барих</dt>
              <dd className="mt-2">+976 7700 0000<br />hello@umanome.mn</dd>
            </div>
            <div>
              <dt className="text-stone">Ажиллах цаг</dt>
              <dd className="mt-2">Даваа - Баасан 11:00 - 22:00<br />Бямба, Ням 12:00 - 23:00</dd>
            </div>
          </dl>
        </div>
        <div className="mt-10 flex flex-col gap-3 border-t border-line/70 pt-6 text-[13px] text-stone sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} Үманомэ</p>
          <div className="flex gap-6">
            <Link href="https://facebook.com" className="transition-colors hover:text-ink">Facebook</Link>
            <Link href="https://instagram.com" className="transition-colors hover:text-ink">Instagram</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
