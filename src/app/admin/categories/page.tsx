import Link from "next/link";
import { prisma } from "@/lib/prisma";
import DeleteButton from "@/components/admin/DeleteButton";
import { deleteCategory } from "@/actions/admin";

type Props = {
  searchParams: Promise<{ error?: string }>;
};

export const metadata = { title: "Ангилал" };

export default async function AdminCategoriesPage({ searchParams }: Props) {
  const { error } = await searchParams;

  const categories = await prisma.category.findMany({
    include: { _count: { select: { foods: true } } },
    orderBy: { createdAt: "asc" },
  });

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl">Ангилал</h1>
          <p className="mt-2 text-sm text-stone">{categories.length} ангилал бүртгэлтэй.</p>
        </div>
        <Link href="/admin/categories/new" className="btn btn-solid btn-sm">
          Шинэ ангилал
        </Link>
      </div>

      {error && (
        <p role="alert" className="mt-6 border border-clay/40 bg-clay/5 px-4 py-3 text-sm text-clay">
          {error}
        </p>
      )}

      {categories.length === 0 ? (
        <p className="mt-10 text-stone">Одоогоор ангилал байхгүй байна.</p>
      ) : (
        <div className="glass mt-8 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-line/70 text-[13px] text-stone">
              <tr>
                <th className="px-5 py-3 font-normal">Нэр</th>
                <th className="px-5 py-3 font-normal">Тайлбар</th>
                <th className="px-5 py-3 font-normal">Хоол</th>
                <th className="px-5 py-3 font-normal">Төлөв</th>
                <th className="px-5 py-3 text-right font-normal">Үйлдэл</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60">
              {categories.map((category) => (
                <tr key={category.id}>
                  <td className="px-5 py-3">{category.name}</td>
                  <td className="max-w-xs px-5 py-3 text-stone">{category.description ?? "—"}</td>
                  <td className="px-5 py-3 text-stone">{category._count.foods}</td>
                  <td className="px-5 py-3">
                    {category.isActive ? (
                      <span className="text-ink">Идэвхтэй</span>
                    ) : (
                      <span className="text-stone">Идэвхгүй</span>
                    )}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-4">
                      <Link href={`/admin/categories/${category.id}`} className="link-quiet text-[13px]">
                        Засах
                      </Link>
                      <DeleteButton
                        action={deleteCategory}
                        id={category.id}
                        confirmText={`"${category.name}" ангиллыг устгах уу?`}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
