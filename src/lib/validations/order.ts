import { z } from "zod";

export const orderItemSchema = z.object({
  foodId: z.string().min(1),
  quantity: z.number().int().min(1, "Тоо ширхэг дор хаяж 1 байна").max(20, "Нэг хоолноос дээд тал нь 20 ширхэг"),
});

export const createOrderSchema = z
  .object({
    items: z.array(orderItemSchema).min(1, "Сагс хоосон байна").max(50),
    orderType: z.enum(["DELIVERY", "PICKUP"]),
    paymentMethod: z.enum(["CARD", "CASH"]).default("CASH"),
    customerName: z.string().trim().min(2, "Нэрээ оруулна уу").max(80),
    customerPhone: z
      .string()
      .trim()
      .min(6, "Утасны дугаараа оруулна уу")
      .max(20)
      .regex(/^[0-9+\-\s()]+$/, "Утасны дугаар буруу байна"),
    deliveryAddress: z.string().trim().max(200).optional(),
    note: z.string().trim().max(500).optional(),
  })
  .refine((data) => data.orderType !== "DELIVERY" || (data.deliveryAddress?.length ?? 0) >= 5, {
    message: "Хүргэлтийн хаягаа оруулна уу",
    path: ["deliveryAddress"],
  });

export type CreateOrderInput = z.infer<typeof createOrderSchema>;

export const updateOrderStatusSchema = z.object({
  orderId: z.string().min(1),
  status: z.enum(["PENDING", "CONFIRMED", "PREPARING", "READY", "COMPLETED", "CANCELLED"]),
});
