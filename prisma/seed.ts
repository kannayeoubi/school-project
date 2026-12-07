import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const categories = [
  { name: "Шөл", description: "Удаан чанасан шөл, гар хийцийн гоймон." },
  { name: "Суши", description: "Өдөр бүр шинээр бэлтгэсэн далайн бүтээгдэхүүн." },
  { name: "Үндсэн хоол", description: "Шарсан болон жигнэсэн халуун хоол." },
  { name: "Зууш", description: "Хоолны өмнө болон хажууд." },
  { name: "Амттан", description: "Хөнгөн, чихэр багатай амттан." },
  { name: "Ундаа", description: "Цай, кофе болон улирлын ундаа." },
];

// image: public/images/foods/<slug>.jpg байрлуулна
const foods: {
  name: string; slug: string; category: string; price: number;
  time: number; description: string;
}[] = [
  { name: "Шоюгийн шөл", slug: "shoyu-ramen", category: "Шөл", price: 22000, time: 15, description: "Тахианы болон далайн хүнсний шөл, зөөлөн шарсан гахайн мах, чанасан өндөг." },
  { name: "Мисо рамэн", slug: "miso-ramen", category: "Шөл", price: 23000, time: 15, description: "Улаан мисо шөл, эрдэнэ шиш, сармисны шарсан тос, гар хийцийн гоймон." },
  { name: "Удон гоймонтой шөл", slug: "udon", category: "Шөл", price: 19000, time: 12, description: "Зузаан гар хийцийн удон гоймон, цайвар шөл, сонгины ногоо." },
  { name: "Цэнхэр загасны суши", slug: "tuna-nigiri", category: "Суши", price: 26000, time: 10, description: "Таван ширхэг нигири, шинэхэн цэнхэр загас, васаби, шарсан цагаан гаа." },
  { name: "Хулд загасны ролл", slug: "salmon-roll", category: "Суши", price: 24000, time: 12, description: "Найман ширхэг ролл, хулд загас, авокадо, цөцгийн бяслаг." },
  { name: "Тэмпура ролл", slug: "tempura-roll", category: "Суши", price: 25000, time: 12, description: "Шарсан сам хорхой, өргөст хэмх, будааны ролл, зөөлөн соус." },
  { name: "Тэрияки тахиа", slug: "teriyaki-chicken", category: "Үндсэн хоол", price: 28000, time: 20, description: "Шарсан тахианы гуя, гоймон, ногоон хоолны хамт." },
  { name: "Үхрийн махтай карэ", slug: "beef-curry", category: "Үндсэн хоол", price: 27000, time: 20, description: "Удаан чанасан үхрийн мах, японы карэ, цагаан будаа." },
  { name: "Хулд загасны шарсан", slug: "grilled-salmon", category: "Үндсэн хоол", price: 34000, time: 22, description: "Нүүрсэн дээр шарсан хулд загас, юзу цитрусын соус, ногоон хоол." },
  { name: "Шарсан тофу", slug: "agedashi-tofu", category: "Үндсэн хоол", price: 18000, time: 12, description: "Шарсан зөөлөн тофу, дашийн шөл, цагаан лууван, сонгино." },
  { name: "Эдамамэ", slug: "edamame", category: "Зууш", price: 9000, time: 5, description: "Далайн давстай жигнэсэн эдамамэ." },
  { name: "Гёза", slug: "gyoza", category: "Зууш", price: 14000, time: 10, description: "Зургаан ширхэг шарсан бууз, цуу шоюгийн соус." },
  { name: "Салат вакамэ", slug: "wakame-salad", category: "Зууш", price: 11000, time: 5, description: "Вакамэ замаг, цуу, кунжутын үр, нимгэн хэрчсэн өргөст хэмх." },
  { name: "Матча зайрмаг", slug: "matcha-ice-cream", category: "Амттан", price: 12000, time: 5, description: "Гар хийцийн матча зайрмаг, улаан буурцагны чихэр." },
  { name: "Мочи", slug: "mochi", category: "Амттан", price: 10000, time: 5, description: "Гурван ширхэг будааны зөөлөн амттан, жимсний дүүргэлттэй." },
  { name: "Хойдзи цай", slug: "hojicha", category: "Ундаа", price: 6000, time: 5, description: "Шарсан ногоон цай, зөөлөн утаат амттай." },
  { name: "Сэнча", slug: "sencha", category: "Ундаа", price: 6000, time: 5, description: "Шинэхэн ногоон цай, цэвэр хөнгөн амттай." },
  { name: "Юзу лимонад", slug: "yuzu-lemonade", category: "Ундаа", price: 8000, time: 5, description: "Юзу, зөгийн бал, газын ус." },
];

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL ?? "admin@umanome.mn";
  const adminPassword = process.env.ADMIN_PASSWORD ?? "ChangeMe123!";

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: "Админ",
      email: adminEmail,
      password: await bcrypt.hash(adminPassword, 12),
      role: "ADMIN",
    },
  });

  const categoryIds: Record<string, string> = {};
  for (const c of categories) {
    const row = await prisma.category.upsert({
      where: { name: c.name },
      update: { description: c.description },
      create: { ...c, image: `/images/categories/${c.name}.jpg` },
    });
    categoryIds[c.name] = row.id;
  }

  const existing = await prisma.food.count();
  if (existing === 0) {
    await prisma.food.createMany({
      data: foods.map((f) => ({
        name: f.name,
        description: f.description,
        price: f.price,
        image: `/images/foods/${f.slug}.jpg`,
        categoryId: categoryIds[f.category],
        preparationTime: f.time,
      })),
    });
  }

  await prisma.setting.upsert({
    where: { key: "heroImage" },
    update: {},
    create: { key: "heroImage", value: "/images/hero.jpg" },
  });
  await prisma.setting.upsert({
    where: { key: "aboutImage" },
    update: {},
    create: { key: "aboutImage", value: "/images/about.jpg" },
  });

  console.log(`Seed дууслаа. Админ: ${adminEmail}`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
