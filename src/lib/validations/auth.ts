import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("И-мэйл хаяг буруу байна"),
  password: z.string().min(1, "Нууц үгээ оруулна уу"),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Нэр дор хаяж 2 тэмдэгт байна").max(80, "Нэр хэт урт байна"),
  email: z.string().trim().toLowerCase().email("И-мэйл хаяг буруу байна"),
  password: z.string().min(8, "Нууц үг дор хаяж 8 тэмдэгт байна").max(72, "Нууц үг хэт урт байна"),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
