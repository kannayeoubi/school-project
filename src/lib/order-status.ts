import type { OrderStatus, PaymentMethod, PaymentStatus } from "@prisma/client";

export const orderStatusLabels: Record<OrderStatus, string> = {
  PENDING: "Хүлээгдэж байна",
  CONFIRMED: "Баталгаажсан",
  PREPARING: "Бэлтгэж байна",
  READY: "Бэлэн болсон",
  COMPLETED: "Дууссан",
  CANCELLED: "Цуцлагдсан",
};

export const orderStatusStyles: Record<OrderStatus, string> = {
  PENDING: "border-line text-stone",
  CONFIRMED: "border-clay/40 text-clay",
  PREPARING: "border-clay/40 text-clay",
  READY: "border-ink/30 text-ink",
  COMPLETED: "border-ink/30 text-ink",
  CANCELLED: "border-line text-stone line-through",
};

export const orderStatuses = Object.keys(orderStatusLabels) as OrderStatus[];

export const paymentMethodLabels: Record<PaymentMethod, string> = {
  CARD: "Карт",
  CASH: "Хүлээн авахдаа",
};

export const paymentStatusLabels: Record<PaymentStatus, string> = {
  PENDING: "Төлөгдөөгүй",
  PAID: "Төлсөн",
  FAILED: "Амжилтгүй",
  REFUNDED: "Буцаагдсан",
};

export const paymentStatusStyles: Record<PaymentStatus, string> = {
  PENDING: "border-line text-stone",
  PAID: "border-emerald-500/40 text-emerald-700 dark:text-emerald-400",
  FAILED: "border-clay/40 text-clay",
  REFUNDED: "border-line text-stone",
};
