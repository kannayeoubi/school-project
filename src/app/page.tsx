import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSiteImages } from "@/lib/settings";
import FoodCard from "@/components/food/FoodCard";
import FoodImage from "@/components/ui/FoodImage";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [featured, categories, images] = await Promise.all([
    prisma.food.findMany({
      where: { isAvailable: true, category: { isActive: true } },
      orderBy: { createdAt: "asc" },
      take: 6,
    }),
    prisma.category.findMany({ where: { isActive: true }, orderBy: { createdAt: "asc" } }),
    getSiteImages(),
  ]);

  return (
    <>
      {/* Hero */}
      <section className="pt-8 lg:pt-12">
        <div className="wrap">
          <div className="glass grid items-stretch gap-8 p-5 sm:p-8 lg:grid-cols-12 lg:gap-12 lg:p-10">
            <div className="flex flex-col justify-center lg:col-span-5 lg:py-14">
              <h1>Үманомэ</h1>
              <p className="mt-8 font-serif text-2xl leading-snug text-ink/90">
                Улирлын шинэхэн түүхий эд, нямбай гар ажиллагаа.
              </p>
              <p className="mt-5 text-stone">
                Шөл, суши, шарсан хоолоо цэснээс сонгоод хүргүүлэх эсвэл ресторанаасаа авна.
              </p>
              <div className="mt-10 flex flex-wrap gap-3">
                <Link href="/menu" className="btn btn-solid">Меню үзэх</Link>
                <Link href="/#about" className="btn btn-line">Бидний тухай</Link>
              </div>
            </div>

            <div className="relative lg:col-span-7">
              <FoodImage
                src={images.heroImage}
                alt="Үманомэ рестораны шөл"
                priority
                sizes="(min-width:1024px) 58vw, 100vw"
                className="aspect-[4/5] w-full rounded-2xl sm:aspect-[5/4] lg:aspect-auto lg:h-full lg:min-h-[560px]"
              />
              <p className="absolute bottom-4 left-4 rounded-full bg-black/40 px-4 py-1.5 text-[12px] text-white backdrop-blur-md">
                Шоюгийн шөл
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured */}
      <section className="section">
        <div className="wrap">
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="text-[12px] uppercase tracking-[0.18em] text-stone">Улирлын сонголт</p>
              <h2 className="mt-2">Онцлох хоол</h2>
            </div>
            <Link href="/menu" className="link-quiet shrink-0 text-sm">Бүх меню</Link>
          </div>
          {featured.length === 0 ? (
            <p className="mt-12 text-stone">Одоогоор хоол нэмэгдээгүй байна. Админ самбараас хоол нэмнэ үү.</p>
          ) : (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3">
              {featured.map((f) => (<FoodCard key={f.id} food={f} />))}
            </div>
          )}
        </div>
      </section>

      {/* Categories */}
      <section className="section pt-0">
        <div className="wrap">
          <h2>Ангилал</h2>
          <ul className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:mt-14 lg:grid-cols-6">
            {categories.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/menu?category=${c.id}`}
                  className="glass-soft group block h-full p-3 transition-transform duration-300 hover:-translate-y-1"
                >
                  <FoodImage
                    src={c.image}
                    alt={c.name}
                    sizes="(min-width:1024px) 16vw, 50vw"
                    className="aspect-square w-full rounded-xl transition-opacity group-hover:opacity-90"
                  />
                  <p className="mt-3 font-serif text-lg">{c.name}</p>
                  {c.description && (
                    <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-stone">{c.description}</p>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* About */}
      <section id="about" className="section pt-0">
        <div className="wrap">
          <div className="glass grid items-center gap-8 p-5 sm:p-8 lg:grid-cols-12 lg:gap-12 lg:p-10">
            <div className="lg:order-2 lg:col-span-5">
              <FoodImage
                src={images.aboutImage}
                alt="Үманомэ рестораны дотор"
                sizes="(min-width:1024px) 40vw, 100vw"
                className="aspect-[4/5] w-full rounded-2xl"
              />
            </div>
            <div className="lg:order-1 lg:col-span-7 lg:py-6">
              <h2>Бидний тухай</h2>
              <div className="mt-8 space-y-5 text-ink/85">
                <p>
                  Үманомэ нь япон хоолны энгийн, тайван уламжлалаас санаа авсан ресторан. Бид цөөн хоолыг сайн хийхийг
                  илүүд үздэг.
                </p>
                <p>
                  Шөлийг өдөр бүр өглөө нь чанаж, загасыг шинэхэн авч, гоймонг өөрсдөө хийнэ. Ширээнд очих хоол ямар
                  байхыг бид хоол бүрээр нь шалгадаг.
                </p>
              </div>
              <Link href="/menu" className="link-quiet mt-10 inline-block text-sm">Цэсийг үзэх</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
