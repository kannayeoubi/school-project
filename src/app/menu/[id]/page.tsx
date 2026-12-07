import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock } from "lucide-react";
import { prisma } from "@/lib/prisma";
import FoodImage from "@/components/ui/FoodImage";
import FoodCard from "@/components/food/FoodCard";
import FoodOrderPanel from "@/components/food/FoodOrderPanel";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const food = await prisma.food.findUnique({ where: { id }, select: { name: true, description: true } });
  if (!food) return { title: "Хоол олдсонгүй" };
  return { title: food.name, description: food.description };
}

export default async function FoodPage({ params }: Props) {
  const { id } = await params;

  const food = await prisma.food.findFirst({
    where: { id, category: { isActive: true } },
    include: { category: true },
  });

  if (!food) notFound();

  const related = await prisma.food.findMany({
    where: { categoryId: food.categoryId, isAvailable: true, id: { not: food.id } },
    orderBy: { createdAt: "asc" },
    take: 3,
  });

  return (
    <>
      <section className="pt-6">
        <div className="wrap">
          <nav
            className="glass-soft inline-flex flex-wrap items-center gap-1 px-4 py-2 text-[13px] text-stone"
            aria-label="Замын заавар"
          >
            <Link href="/menu" className="rounded-full px-2 py-1 transition-colors hover:text-ink">
              Меню
            </Link>
            <span className="mx-1">/</span>
            <Link
              href={`/menu?category=${food.categoryId}`}
              className="rounded-full px-2 py-1 transition-colors hover:text-ink"
            >
              {food.category.name}
            </Link>
            <span className="mx-1">/</span>
            <span className="px-2 py-1 text-ink">{food.name}</span>
          </nav>
        </div>
      </section>

      <section className="section pt-8">
        <div className="wrap">
          <div className="glass grid gap-8 p-5 sm:p-8 lg:grid-cols-12 lg:gap-12 lg:p-10">
            <div className="lg:col-span-6">
              <FoodImage
                src={food.image}
                alt={food.name}
                priority
                sizes="(min-width:1024px) 50vw, 100vw"
                className="aspect-[4/5] w-full rounded-2xl"
              />
            </div>

            <div className="flex flex-col justify-center lg:col-span-6 lg:py-4">
              <p className="text-[13px] uppercase tracking-[0.14em] text-stone">{food.category.name}</p>
              <h1 className="mt-4">{food.name}</h1>
              <p className="mt-4 text-lg tabular-nums text-clay">{formatPrice(food.price)}</p>
              <p className="mt-8 text-ink/85">{food.description}</p>

              <div className="glass-soft mt-6 inline-flex w-fit items-center gap-2 px-4 py-2 text-sm text-stone">
                <Clock size={16} strokeWidth={1.5} />
                <span>Бэлтгэх хугацаа: {food.preparationTime} минут</span>
              </div>

              {!food.isAvailable && <p className="mt-6 text-sm text-clay">Одоогоор дууссан байна.</p>}

              <FoodOrderPanel
                food={{
                  id: food.id,
                  name: food.name,
                  price: food.price,
                  image: food.image,
                  isAvailable: food.isAvailable,
                }}
              />

              <Link href="/cart" className="link-quiet mt-10 inline-block text-sm">
                Сагс руу очих
              </Link>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section pt-0">
          <div className="wrap">
            <h2>Мөн туршиж үзээрэй</h2>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <FoodCard key={item.id} food={item} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
