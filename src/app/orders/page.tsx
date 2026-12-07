import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { orderStatusLabels, orderStatusStyles, paymentMethodLabels, paymentStatusLabels, paymentStatusStyles } from "@/lib/order-status";
import { cn, formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Миний захиалгууд",
  description: "Таны хийсэн захиалгын түүх.",
};

const dateFormatter = new Intl.DateTimeFormat("mn-MN", { dateStyle: "medium", timeStyle: "short" });

type Props = {
  searchParams: Promise<{ created?: string }>;
};

export default async function OrdersPage({ searchParams }: Props) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect("/login?callbackUrl=/orders");

  const { created } = await searchParams;
  const createdOrderNumber = created && /^UM-\d{6}-[A-Z0-9]{4}$/.test(created) ? created : null;

  const orders = await prisma.order.findMany({
    where: { userId },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <>
      <section className="pt-8 lg:pt-12">
        <div className="wrap">
          <div className="glass p-8 lg:p-12">
            <h1>Миний захиалгууд</h1>
            <p className="mt-5 text-stone">Захиалгын төлөв, дэлгэрэнгүй мэдээлэл.</p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap max-w-3xl">
          {created && (
            <p className="glass-soft mb-8 px-5 py-4 text-sm">
              Захиалга амжилттай бүртгэгдлээ
              {createdOrderNumber ? `: ${createdOrderNumber}` : ""}. Бид удахгүй холбогдох болно.
            </p>
          )}

          {orders.length === 0 ? (
            <div className="glass p-10 text-center">
              <p className="mx-auto text-stone">Танд одоогоор захиалга байхгүй байна.</p>
              <Link href="/menu" className="btn btn-solid mt-8">
                Меню үзэх
              </Link>
            </div>
          ) : (
            <ul className="space-y-6">
              {orders.map((order) => (
                <li key={order.id} className="glass">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/70 px-6 py-4">
                    <div>
                      <p className="text-sm font-medium">{order.orderNumber}</p>
                      <p className="text-[13px] text-stone">{dateFormatter.format(order.createdAt)}</p>
                    </div>
                    <span
                      className={cn(
                        "rounded-full border px-3 py-1 text-[12px] uppercase tracking-[0.08em]",
                        orderStatusStyles[order.status]
                      )}
                    >
                      {orderStatusLabels[order.status]}
                    </span>
                  </div>

                  <ul className="divide-y divide-line/60 px-6">
                    {order.items.map((item) => (
                      <li key={item.id} className="flex items-baseline justify-between gap-4 py-3 text-sm">
                        <span>
                          {item.foodName} <span className="text-stone">× {item.quantity}</span>
                        </span>
                        <span className="tabular-nums">{formatPrice(item.subtotal)}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line/70 px-6 py-4 text-sm">
                    <div className="text-stone">
                      {order.orderType === "DELIVERY" ? "Хүргэлт" : "Өөрөө авах"} · {order.customerPhone}
                      {order.orderType === "DELIVERY" && order.deliveryAddress && (
                        <span className="block">{order.deliveryAddress}</span>
                      )}
                      <span className="mt-2 flex flex-wrap items-center gap-2">
                        <span
                          className={cn(
                            "rounded-full border px-2.5 py-0.5 text-[12px]",
                            paymentStatusStyles[order.paymentStatus]
                          )}
                        >
                          {paymentStatusLabels[order.paymentStatus]}
                        </span>
                        <span className="text-[12px]">{paymentMethodLabels[order.paymentMethod]}</span>
                      </span>
                    </div>
                    <p className="font-medium tabular-nums">Нийт: {formatPrice(order.totalAmount)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}
