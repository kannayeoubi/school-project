import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { orderStatusLabels, orderStatusStyles, paymentStatusLabels, paymentStatusStyles } from "@/lib/order-status";
import { cn, formatPrice } from "@/lib/utils";

export const metadata = { title: "Самбар" };

const dateFormatter = new Intl.DateTimeFormat("mn-MN", { dateStyle: "medium", timeStyle: "short" });

export default async function AdminDashboardPage() {
  const [foodCount, categoryCount, orderCount, pendingCount, revenue, recentOrders] = await Promise.all([
    prisma.food.count(),
    prisma.category.count(),
    prisma.order.count(),
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.order.aggregate({ where: { status: "COMPLETED" }, _sum: { totalAmount: true } }),
    prisma.order.findMany({ take: 5, orderBy: { createdAt: "desc" }, include: { items: true } }),
  ]);

  const stats = [
    { label: "Хоол", value: String(foodCount), href: "/admin/foods" },
    { label: "Ангилал", value: String(categoryCount), href: "/admin/categories" },
    { label: "Нийт захиалга", value: String(orderCount), href: "/admin/orders" },
    { label: "Хүлээгдэж байна", value: String(pendingCount), href: "/admin/orders?status=PENDING" },
    {
      label: "Дууссан захиалгын орлого",
      value: formatPrice(revenue._sum.totalAmount ?? 0),
      href: "/admin/orders?status=COMPLETED",
    },
  ];

  return (
    <>
      <div>
        <h1 className="text-3xl">Самбар</h1>
        <p className="mt-2 text-sm text-stone">Рестораны өнөөгийн байдал.</p>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="glass-soft p-5 transition-transform duration-300 hover:-translate-y-0.5"
          >
            <p className="text-[13px] text-stone">{stat.label}</p>
            <p className="mt-3 font-serif text-3xl tabular-nums">{stat.value}</p>
          </Link>
        ))}
      </div>

      <div className="mt-12">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-2xl">Сүүлийн захиалгууд</h2>
          <Link href="/admin/orders" className="link-quiet text-sm">
            Бүгдийг харах
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <p className="mt-8 text-stone">Одоогоор захиалга байхгүй байна.</p>
        ) : (
          <div className="glass mt-6 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-line/70 text-[13px] text-stone">
                <tr>
                  <th className="px-5 py-3 font-normal">Дугаар</th>
                  <th className="px-5 py-3 font-normal">Хэрэглэгч</th>
                  <th className="px-5 py-3 font-normal">Огноо</th>
                  <th className="px-5 py-3 font-normal">Төлөв</th>
                  <th className="px-5 py-3 text-right font-normal">Нийт</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60">
                {recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="px-5 py-3">{order.orderNumber}</td>
                    <td className="px-5 py-3">{order.customerName}</td>
                    <td className="px-5 py-3 text-stone">{dateFormatter.format(order.createdAt)}</td>
                    <td className="px-5 py-3">
                      <span
                        className={cn(
                          "rounded-full border px-2 py-0.5 text-[12px] uppercase tracking-[0.06em]",
                          orderStatusStyles[order.status]
                        )}
                      >
                        {orderStatusLabels[order.status]}
                      </span>
                      <span
                        className={cn(
                          "mt-1 block w-fit rounded-full border px-2 py-0.5 text-[11px]",
                          paymentStatusStyles[order.paymentStatus]
                        )}
                      >
                        {paymentStatusLabels[order.paymentStatus]}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right tabular-nums">{formatPrice(order.totalAmount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
