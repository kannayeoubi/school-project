import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { createOrderSchema } from "@/lib/validations/order";

function generateOrderNumber() {
  const date = new Date().toISOString().slice(2, 10).replace(/-/g, "");
  const random = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `UM-${date}-${random}`;
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Захиалга хийхийн тулд нэвтэрнэ үү" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = createOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Мэдээлэл буруу байна" },
      { status: 400 }
    );
  }

  const { items, orderType, paymentMethod, customerName, customerPhone, deliveryAddress, note } = parsed.data;

  const foodIds = [...new Set(items.map((item) => item.foodId))];
  const foods = await prisma.food.findMany({
    where: { id: { in: foodIds }, isAvailable: true, category: { isActive: true } },
  });

  if (foods.length !== foodIds.length) {
    return NextResponse.json(
      { error: "Сагсанд байгаа зарим хоол боломжгүй болсон байна. Сагсаа шинэчилнэ үү." },
      { status: 409 }
    );
  }

  const foodsById = new Map(foods.map((food) => [food.id, food]));
  const orderItems = items.map((item) => {
    const food = foodsById.get(item.foodId)!;
    return {
      foodId: food.id,
      foodName: food.name,
      foodPrice: food.price,
      quantity: item.quantity,
      subtotal: food.price * item.quantity,
    };
  });
  const totalAmount = orderItems.reduce((sum, item) => sum + item.subtotal, 0);

  // Туршилтын төлбөр: бодит gateway холбогдох хүртэл картын захиалгыг төлсөн гэж тэмдэглэнэ.
  const isCard = paymentMethod === "CARD";
  const paymentStatus = isCard ? "PAID" : "PENDING";
  const paymentReference = isCard
    ? `SIM-${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2, 6).toUpperCase()}`
    : null;
  const paidAt = isCard ? new Date() : null;

  const order = await prisma.order.create({
    data: {
      orderNumber: generateOrderNumber(),
      userId: session.user.id,
      totalAmount,
      orderType,
      paymentMethod,
      paymentStatus,
      paymentReference,
      paidAt,
      customerName,
      customerPhone,
      deliveryAddress: orderType === "DELIVERY" ? (deliveryAddress ?? null) : null,
      note: note || null,
      items: { create: orderItems },
    },
    select: { id: true, orderNumber: true },
  });

  return NextResponse.json(order, { status: 201 });
}
