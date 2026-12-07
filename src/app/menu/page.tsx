import Link from "next/link";
import { prisma } from "@/lib/prisma";
import FoodCard from "@/components/food/FoodCard";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Меню",
  description: "Үманомэ рестораны бүх хоол, ангилал.",
};

type Props = {
  searchParams: Promise<{ category?: string }>;
};

export default async function MenuPage({ searchParams }: Props) {
  const { category } = await searchParams;

  const categories = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "asc" },
  });

  const activeCategory = categories.find((c) => c.id === category);

  const foods = await prisma.food.findMany({
    where: {
      isAvailable: true,
      category: { isActive: true },
      ...(activeCategory ? { categoryId: activeCategory.id } : {}),
    },
    orderBy: [{ category: { createdAt: "asc" } }, { createdAt: "asc" }],
  });

  return (
    <>
      <section className="pt-8 lg:pt-12">
        <div className="wrap">
          <div className="glass p-8 lg:p-12">
            <h1>Меню</h1>
            <p className="mt-6 max-w-xl text-stone">
              {activeCategory
                ? `${activeCategory.name} — ${activeCategory.description ?? "Улирлын шинэхэн түүхий эдээр бэлтгэсэн хоол."}`
                : "Улирлын шинэхэн түүхий эдээр бэлтгэсэн хоолноос сонгоорой."}
            </p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <nav className="glass-soft flex flex-wrap gap-2 p-2" aria-label="Ангилал">
            <Link
              href="/menu"
              className={cn(
                "rounded-full px-4 py-2 text-sm transition-colors",
                !activeCategory
                  ? "bg-ink text-paper"
                  : "text-stone hover:bg-white/50 hover:text-ink dark:hover:bg-white/10"
              )}
            >
              Бүгд
            </Link>
            {categories.map((c) => (
              <Link
                key={c.id}
                href={`/menu?category=${c.id}`}
                className={cn(
                  "rounded-full px-4 py-2 text-sm transition-colors",
                  activeCategory?.id === c.id
                    ? "bg-ink text-paper"
                    : "text-stone hover:bg-white/50 hover:text-ink dark:hover:bg-white/10"
                )}
              >
                {c.name}
              </Link>
            ))}
          </nav>

          {foods.length === 0 ? (
            <p className="mt-16 text-stone">
              Энэ ангилалд одоогоор хоол байхгүй байна.{" "}
              <Link href="/menu" className="link-quiet">
                Бүх меню үзэх
              </Link>
            </p>
          ) : (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:mt-10 lg:grid-cols-3">
              {foods.map((food) => (
                <FoodCard key={food.id} food={food} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
