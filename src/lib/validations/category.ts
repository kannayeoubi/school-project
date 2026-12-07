import { z } from "zod";

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Нэр дор хаяж 2 тэмдэгт байна").max(60, "Нэр хэт урт байна"),
  description: z.string().trim().max(500, "Тайлбар хэт урт байна").optional(),
  image: z
    .string()
    .trim()
    .max(500, "Зургийн зам хэт урт байна")
    .optional()
    .refine((value) => !value || value.startsWith("/") || /^https?:\/\//i.test(value), {
      message: "Зургийн зам /images/... эсвэл https:// URL байх ёстой",
    }),
});
