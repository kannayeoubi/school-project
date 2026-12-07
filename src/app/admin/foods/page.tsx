import Link from "next/link";
import { prisma } from "@/lib/prisma";
import DeleteButton from "@/components/admin/DeleteButton";
import FoodImage from "@/components/ui/FoodImage";
import { deleteFood } from "@/actions/admin";
import { formatPrice } from "@/lib/utils";

export const metadata = { title: "Хоол" };

export default async function AdminFoodsPage() {
  const foods = await prisma.food.findMany({
    include: { category: true },
    orderBy: [{ category: { createdAt: "asc" } }, { createdAt: "asc" }],
  });

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl">Хоол</h1>
          <p className="mt-2 text-sm text-stone">{foods.length} хоол бүртгэлтэй.</p>
        </div>
        <Link href="/admin/foods/new" className="btn btn-solid btn-sm">
          Шинэ хоол
        </Link>
      </div>

      {foods.length === 0 ? (
        <p className="mt-10 text-stone">Одоогоор хоол байхгүй байна.</p>
      ) : (
        <div className="glass mt-8 overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-line/70 text-[13px] text-stone">
              <tr>
                <th className="px-5 py-3 font-normal">Хоол</th>
                <th className="px-5 py-3 font-normal">Ангилал</th>
                <th className="px-5 py-3 font-normal">Үнэ</th>
                <th className="px-5 py-3 font-normal">Хугацаа</th>
                <th className="px-5 py-3 font-normal">Төлөв</th>
                <th className="px-5 py-3 text-right font-normal">Үйлдэл</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60">
              {foods.map((food) => (
                <tr key={food.id}>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <FoodImage src={food.image} alt={food.name} sizes="56px" className="h-14 w-12 shrink-0" />
                      <span>{food.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-stone">{food.category.name}</td>
                  <td className="px-5 py-3 tabular-nums">{formatPrice(food.price)}</td>
                  <td className="px-5 py-3 text-stone">{food.preparationTime} мин</td>
                  <td className="px-5 py-3">
                    {food.isAvailable ? (
                      <span className="text-ink">Боломжтой</span>
                    ) : (
                      <span className="text-stone">Дууссан</span>
                    )}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-4">
                      <Link href={`/admin/foods/${food.id}`} className="link-quiet text-[13px]">
                        Засах
                      </Link>
                      <DeleteButton
                        action={deleteFood}
                        id={food.id}
                        confirmText={`"${food.name}" хоолыг устгах уу?`}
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
