import Link from "next/link";
import type { OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { markOrderPaid, updateOrderStatus } from "@/actions/admin";
import { orderStatusLabels, orderStatusStyles, orderStatuses, paymentMethodLabels, paymentStatusLabels, paymentStatusStyles } from "@/lib/order-status";
import { cn, formatPrice } from "@/lib/utils";

export const metadata = { title: "Захиалга" };

const dateFormatter = new Intl.DateTimeFormat("mn-MN", { dateStyle: "medium", timeStyle: "short" });

type Props = {
  searchParams: Promise<{ status?: string; error?: string }>;
};

export default async function AdminOrdersPage({ searchParams }: Props) {
  const { status, error } = await searchParams;
  const activeStatus =
    status && status in orderStatusLabels ? (status as OrderStatus) : undefined;

  const [orders, grouped] = await Promise.all([
    prisma.order.findMany({
      where: activeStatus ? { status: activeStatus } : undefined,
      include: { items: true, user: { select: { email: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.order.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);

  const counts = Object.fromEntries(grouped.map((group) => [group.status, group._count._all])) as Partial<
    Record<OrderStatus, number>
  >;
  const totalCount = grouped.reduce((sum, group) => sum + group._count._all, 0);

  return (
    <>
      <div>
        <h1 className="text-3xl">Захиалга</h1>
        <p className="mt-2 text-sm text-stone">{orders.length} захиалга харагдаж байна.</p>
      </div>

      {error && (
        <p role="alert" className="mt-6 border border-clay/40 bg-clay/5 px-4 py-3 text-sm text-clay">
          {error}
        </p>
      )}

      <nav className="glass-soft mt-8 flex flex-wrap gap-2 p-2" aria-label="Төлөвөөр шүүх">
        <Link
          href="/admin/orders"
          className={cn(
            "rounded-full px-4 py-2 text-sm transition-colors",
            !activeStatus
              ? "bg-ink text-paper"
              : "text-stone hover:bg-white/50 hover:text-ink dark:hover:bg-white/10"
          )}
        >
          Бүгд ({totalCount})
        </Link>
        {orderStatuses.map((value) => (
          <Link
            key={value}
            href={`/admin/orders?status=${value}`}
            className={cn(
              "rounded-full px-4 py-2 text-sm transition-colors",
              activeStatus === value
                ? "bg-ink text-paper"
                : "text-stone hover:bg-white/50 hover:text-ink dark:hover:bg-white/10"
            )}
          >
            {orderStatusLabels[value]} ({counts[value] ?? 0})
          </Link>
        ))}
      </nav>

      {orders.length === 0 ? (
        <p className="mt-10 text-stone">Энэ төлөвт захиалга байхгүй байна.</p>
      ) : (
        <ul className="mt-8 space-y-6">
          {orders.map((order) => (
            <li key={order.id} className="glass">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line/70 px-6 py-4">
                <div>
                  <p className="text-sm font-medium">{order.orderNumber}</p>
                  <p className="text-[13px] text-stone">{dateFormatter.format(order.createdAt)}</p>
                  <p className="mt-2 text-sm">
                    {order.customerName} · {order.customerPhone}
                  </p>
                  <p className="text-[13px] text-stone">{order.user.email}</p>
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

              <div className="flex flex-wrap items-end justify-between gap-6 border-t border-line/70 px-6 py-4">
                <div className="text-sm text-stone">
                  <p>
                    {order.orderType === "DELIVERY" ? "Хүргэлт" : "Өөрөө авах"}
                    {order.orderType === "DELIVERY" && order.deliveryAddress && ` · ${order.deliveryAddress}`}
                  </p>
                  {order.note && <p className="mt-1">Тэмдэглэл: {order.note}</p>}
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        "rounded-full border px-2.5 py-0.5 text-[12px]",
                        paymentStatusStyles[order.paymentStatus]
                      )}
                    >
                      {paymentStatusLabels[order.paymentStatus]}
                    </span>
                    <span className="text-[12px]">{paymentMethodLabels[order.paymentMethod]}</span>
                    {order.paymentReference && (
                      <span className="text-[11px] text-stone/80">{order.paymentReference}</span>
                    )}
                    {order.paymentStatus === "PENDING" && (
                      <form action={markOrderPaid}>
                        <input type="hidden" name="orderId" value={order.id} />
                        <button
                          type="submit"
                          className="rounded-full border border-line px-2.5 py-0.5 text-[11px] text-stone transition-colors hover:border-ink hover:text-ink"
                        >
                          Төлсөн болгох
                        </button>
                      </form>
                    )}
                  </div>
                  <p className="mt-2 font-medium text-ink tabular-nums">Нийт: {formatPrice(order.totalAmount)}</p>
                </div>

                <form action={updateOrderStatus} className="flex flex-wrap items-center gap-3">
                  <input type="hidden" name="orderId" value={order.id} />
                  <label htmlFor={`status-${order.id}`} className="sr-only">
                    Захиалгын төлөв
                  </label>
                  <select
                    key={order.status}
                    id={`status-${order.id}`}
                    name="status"
                    defaultValue={order.status}
                    className="field w-auto min-w-[9rem] py-2"
                  >
                    {orderStatuses.map((value) => (
                      <option key={value} value={value}>
                        {orderStatusLabels[value]}
                      </option>
                    ))}
                  </select>
                  <button type="submit" className="btn btn-line btn-sm">
                    Төлөв хадгалах
                  </button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
