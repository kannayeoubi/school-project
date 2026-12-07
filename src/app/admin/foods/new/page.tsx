import Link from "next/link";
import { prisma } from "@/lib/prisma";
import FoodForm from "@/components/admin/FoodForm";
import { createFood } from "@/actions/admin";

export const metadata = { title: "Шинэ хоол" };

export default async function NewFoodPage() {
  const categories = await prisma.category.findMany({
    orderBy: { createdAt: "asc" },
    select: { id: true, name: true },
  });

  return (
    <>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-3xl">Шинэ хоол</h1>
        <Link href="/admin/foods" className="link-quiet text-sm">
          Буцах
        </Link>
      </div>

      {categories.length === 0 ? (
        <div className="glass mt-8 max-w-xl p-6">
          <p className="text-sm text-stone">
            Хоол нэмэхийн тулд эхлээд ангилал үүсгэнэ үү.
          </p>
          <Link href="/admin/categories/new" className="btn btn-solid btn-sm mt-5">
            Ангилал нэмэх
          </Link>
        </div>
      ) : (
        <FoodForm action={createFood} categories={categories} />
      )}
    </>
  );
}
