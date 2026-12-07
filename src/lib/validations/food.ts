import { z } from "zod";

export const foodSchema = z.object({
  name: z.string().trim().min(2, "Нэр дор хаяж 2 тэмдэгт байна").max(100, "Нэр хэт урт байна"),
  description: z
    .string()
    .trim()
    .min(10, "Тайлбар дор хаяж 10 тэмдэгт байна")
    .max(1000, "Тайлбар хэт урт байна"),
  price: z.coerce.number().int("Үнэ бүхэл тоо байх ёстой").min(0, "Үнэ сөрөг байж болохгүй").max(10_000_000),
  categoryId: z.string().min(1, "Ангилал сонгоно уу"),
  image: z
    .string()
    .trim()
    .max(500, "Зургийн зам хэт урт байна")
    .optional()
    .refine((value) => !value || value.startsWith("/") || /^https?:\/\//i.test(value), {
      message: "Зургийн зам /images/... эсвэл https:// URL байх ёстой",
    }),
  preparationTime: z.coerce
    .number()
    .int("Хугацаа бүхэл тоо байх ёстой")
    .min(1, "Хугацаа дор хаяж 1 минут байна")
    .max(240, "Хугацаа 240 минутаас их байж болохгүй"),
});
