"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Banknote, CreditCard, Minus, Plus, X } from "lucide-react";
import { useCart } from "@/store/cart";
import FoodImage from "@/components/ui/FoodImage";
import PaymentModal from "@/components/cart/PaymentModal";
import { cn, formatPrice } from "@/lib/utils";

type OrderType = "DELIVERY" | "PICKUP";
type PaymentMethod = "CARD" | "CASH";

export default function CartPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const lines = useCart((state) => state.lines);
  const setQuantity = useCart((state) => state.setQuantity);
  const remove = useCart((state) => state.remove);
  const clear = useCart((state) => state.clear);

  const [mounted, setMounted] = useState(false);
  const [orderType, setOrderType] = useState<OrderType>("DELIVERY");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("CARD");
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const name = session?.user?.name;
    if (name) setCustomerName((current) => current || name);
  }, [session?.user?.name]);

  const total = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);

  async function createOrder() {
    setError(null);

    if (status !== "authenticated") {
      router.push("/login?callbackUrl=/cart");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: lines.map((line) => ({ foodId: line.foodId, quantity: line.quantity })),
          orderType,
          paymentMethod,
          customerName,
          customerPhone,
          deliveryAddress: deliveryAddress || undefined,
          note: note || undefined,
        }),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(data.error ?? "Захиалга үүсгэхэд алдаа гарлаа");
        return;
      }

      clear();
      router.push(`/orders?created=${encodeURIComponent(data.orderNumber ?? "")}`);
      router.refresh();
    } catch {
      setError("Сүлжээний алдаа гарлаа. Дахин оролдоно уу.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (status !== "authenticated") {
      router.push("/login?callbackUrl=/cart");
      return;
    }

    if (paymentMethod === "CARD") {
      setPaymentOpen(true);
      return;
    }

    void createOrder();
  }

  if (!mounted) {
    return <div className="wrap py-24" />;
  }

  if (lines.length === 0) {
    return (
      <section className="section">
        <div className="wrap">
          <div className="glass mx-auto max-w-md p-10 text-center">
            <h1>Сагс</h1>
            <p className="mx-auto mt-6 text-stone">Таны сагс хоосон байна.</p>
            <Link href="/menu" className="btn btn-solid mt-10">
              Меню үзэх
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="pt-8 lg:pt-12">
        <div className="wrap">
          <div className="glass p-8 lg:p-12">
            <h1>Сагс</h1>
            <p className="mt-5 text-stone">
              {lines.length} төрлийн хоол, нийт {formatPrice(total)}
            </p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap grid gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <ul className="glass divide-y divide-line/60 p-4 sm:p-6">
              {lines.map((line) => (
                <li key={line.foodId} className="flex gap-5 py-5 first:pt-0 last:pb-0">
                  <FoodImage
                    src={line.image}
                    alt={line.name}
                    sizes="96px"
                    className="h-24 w-20 shrink-0 rounded-xl"
                  />
                  <div className="flex flex-1 flex-col justify-between gap-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <Link href={`/menu/${line.foodId}`} className="font-serif text-xl">
                          {line.name}
                        </Link>
                        <p className="mt-1 text-sm text-stone">{formatPrice(line.price)}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => remove(line.foodId)}
                        className="text-stone transition-colors hover:text-clay"
                        aria-label={`${line.name}-г сагснаас хасах`}
                      >
                        <X size={18} strokeWidth={1.5} />
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <div className="neu flex items-center rounded-full">
                        <button
                          type="button"
                          onClick={() => setQuantity(line.foodId, line.quantity - 1)}
                          className="px-3 py-2 text-stone transition-colors hover:text-ink"
                          aria-label="Тоог хасах"
                        >
                          <Minus size={14} strokeWidth={1.5} />
                        </button>
                        <span className="w-8 text-center text-sm tabular-nums">{line.quantity}</span>
                        <button
                          type="button"
                          onClick={() => setQuantity(line.foodId, line.quantity + 1)}
                          className="px-3 py-2 text-stone transition-colors hover:text-ink disabled:opacity-40"
                          disabled={line.quantity >= 20}
                          aria-label="Тоог нэмэх"
                        >
                          <Plus size={14} strokeWidth={1.5} />
                        </button>
                      </div>
                      <p className="text-sm tabular-nums">{formatPrice(line.price * line.quantity)}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex items-center justify-between">
              <button type="button" onClick={clear} className="text-sm text-stone transition-colors hover:text-clay">
                Сагс цэвэрлэх
              </button>
              <Link href="/menu" className="link-quiet text-sm">
                Хоол нэмэх
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <form onSubmit={handleSubmit} className="glass p-6 lg:p-8">
              <h2 className="text-2xl">Захиалга</h2>

              <div className="mt-8 space-y-5">
                <fieldset>
                  <legend className="mb-2 text-sm">Хүлээн авах хэлбэр</legend>
                  <div className="grid grid-cols-2 gap-3">
                    {(
                      [
                        { value: "DELIVERY", label: "Хүргэлт" },
                        { value: "PICKUP", label: "Өөрөө авах" },
                      ] as const
                    ).map((option) => (
                      <label
                        key={option.value}
                        className={cn(
                          "cursor-pointer rounded-full border px-4 py-3 text-center text-sm transition-colors",
                          orderType === option.value
                            ? "border-transparent bg-ink text-paper"
                            : "border-white/40 bg-white/40 text-stone backdrop-blur-md hover:border-clay/40 hover:text-ink dark:border-white/10 dark:bg-white/[0.04]"
                        )}
                      >
                        <input
                          type="radio"
                          name="orderType"
                          value={option.value}
                          checked={orderType === option.value}
                          onChange={() => setOrderType(option.value)}
                          className="sr-only"
                        />
                        {option.label}
                      </label>
                    ))}
                  </div>
                </fieldset>

                <fieldset>
                  <legend className="mb-2 text-sm">Төлбөрийн хэлбэр</legend>
                  <div className="grid grid-cols-2 gap-3">
                    {(
                      [
                        { value: "CARD", label: "Картаар төлөх", icon: CreditCard },
                        { value: "CASH", label: "Хүлээн авахдаа", icon: Banknote },
                      ] as const
                    ).map((option) => {
                      const Icon = option.icon;
                      return (
                        <label
                          key={option.value}
                          className={cn(
                            "flex cursor-pointer items-center justify-center gap-2 rounded-full border px-4 py-3 text-center text-sm transition-colors",
                            paymentMethod === option.value
                              ? "border-transparent bg-ink text-paper"
                              : "border-white/40 bg-white/40 text-stone backdrop-blur-md hover:border-clay/40 hover:text-ink dark:border-white/10 dark:bg-white/[0.04]"
                          )}
                        >
                          <input
                            type="radio"
                            name="paymentMethod"
                            value={option.value}
                            checked={paymentMethod === option.value}
                            onChange={() => setPaymentMethod(option.value)}
                            className="sr-only"
                          />
                          <Icon size={16} strokeWidth={1.6} />
                          {option.label}
                        </label>
                      );
                    })}
                  </div>
                  <p className="mt-2 text-[12px] text-stone">
                    {paymentMethod === "CARD"
                      ? "Захиалга баталгаажихаас өмнө төлбөрийн цонх нээгдэнэ."
                      : "Захиалгыг хүлээн авахдаа бэлнээр төлнө."}
                  </p>
                </fieldset>

                <div>
                  <label htmlFor="customerName" className="mb-2 block text-sm">
                    Нэр
                  </label>
                  <input
                    id="customerName"
                    className="field"
                    value={customerName}
                    onChange={(event) => setCustomerName(event.target.value)}
                    autoComplete="name"
                    required
                    minLength={2}
                    maxLength={80}
                  />
                </div>

                <div>
                  <label htmlFor="customerPhone" className="mb-2 block text-sm">
                    Утас
                  </label>
                  <input
                    id="customerPhone"
                    type="tel"
                    className="field"
                    value={customerPhone}
                    onChange={(event) => setCustomerPhone(event.target.value)}
                    autoComplete="tel"
                    placeholder="99112233"
                    required
                    minLength={6}
                    maxLength={20}
                  />
                </div>

                {orderType === "DELIVERY" && (
                  <div>
                    <label htmlFor="deliveryAddress" className="mb-2 block text-sm">
                      Хүргэлтийн хаяг
                    </label>
                    <input
                      id="deliveryAddress"
                      className="field"
                      value={deliveryAddress}
                      onChange={(event) => setDeliveryAddress(event.target.value)}
                      autoComplete="street-address"
                      placeholder="Дүүрэг, хороолол, байр, тоот"
                      required
                      maxLength={200}
                    />
                  </div>
                )}

                <div>
                  <label htmlFor="note" className="mb-2 block text-sm">
                    Тэмдэглэл <span className="text-stone">(сонголтоор)</span>
                  </label>
                  <textarea
                    id="note"
                    className="field resize-none"
                    rows={3}
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    maxLength={500}
                  />
                </div>
              </div>

              <div className="mt-8 flex items-baseline justify-between border-t border-line/70 pt-6">
                <span className="text-sm text-stone">Нийт</span>
                <span className="text-lg tabular-nums">{formatPrice(total)}</span>
              </div>

              {error && (
                <p role="alert" className="mt-4 border border-clay/40 bg-clay/5 px-4 py-3 text-sm text-clay">
                  {error}
                </p>
              )}

              {status !== "authenticated" && (
                <p className="mt-4 text-[13px] text-stone">
                  Захиалга өгөхийн тулд{" "}
                  <Link href="/login?callbackUrl=/cart" className="link-quiet">
                    нэвтэрнэ үү
                  </Link>
                  .
                </p>
              )}

              <button
                type="submit"
                className="btn btn-solid mt-6 w-full"
                disabled={submitting || status === "loading"}
              >
                {submitting
                  ? "Илгээж байна..."
                  : paymentMethod === "CARD"
                    ? `Төлбөр төлөх · ${formatPrice(total)}`
                    : "Захиалга өгөх"}
              </button>
            </form>
          </div>
        </div>
      </section>

      <PaymentModal
        open={paymentOpen}
        total={total}
        onClose={() => setPaymentOpen(false)}
        onSuccess={() => {
          setPaymentOpen(false);
          void createOrder();
        }}
      />
    </>
  );
}
