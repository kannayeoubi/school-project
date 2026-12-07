import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { auth } from "@/auth";
import AdminNav from "@/components/admin/AdminNav";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { default: "Админ", template: "%s | Админ" },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/admin");
  if (session.user.role !== "ADMIN") redirect("/");

  return (
    <div className="min-h-screen">
      <AdminNav name={session.user.name ?? session.user.email ?? "Админ"} />
      <div className="wrap py-10 lg:py-14">{children}</div>
    </div>
  );
}
