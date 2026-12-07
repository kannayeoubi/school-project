import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import FoodForm from "@/components/admin/FoodForm";
import { updateFood } from "@/actions/admin";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const food = await prisma.food.findUnique({ where: { id }, select: { name: true } });
  return { title: food ? `${food.name} засах` : "Хоол засах" };
}

export default async function EditFoodPage({ params }: Props) {
  const { id } = await params;

  const [food, categories] = await Promise.all([
    prisma.food.findUnique({ where: { id } }),
    prisma.category.findMany({ orderBy: { createdAt: "asc" }, select: { id: true, name: true } }),
  ]);

  if (!food) notFound();

  return (
    <>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl">{food.name}</h1>
          <p className="mt-2 text-sm text-stone">Хоолны мэдээлэл засах.</p>
        </div>
        <Link href="/admin/foods" className="link-quiet text-sm">
          Буцах
        </Link>
      </div>

      <FoodForm
        action={updateFood}
        categories={categories}
        initial={{
          id: food.id,
          name: food.name,
          description: food.description,
          price: food.price,
          categoryId: food.categoryId,
          image: food.image,
          preparationTime: food.preparationTime,
          isAvailable: food.isAvailable,
        }}
      />
    </>
  );
}
