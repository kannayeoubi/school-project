"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { useCart } from "@/store/cart";
import { cn } from "@/lib/utils";

type Props = {
  food: { id: string; name: string; price: number; image: string | null; isAvailable: boolean };
  quantity?: number;
  className?: string;
  size?: "sm" | "md";
};

export default function AddToCartButton({ food, quantity = 1, className, size = "sm" }: Props) {
  const add = useCart((s) => s.add);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setDone(false), 1600);
    return () => clearTimeout(t);
  }, [done]);

  if (!food.isAvailable) {
    return (
      <span className={cn("btn btn-line cursor-not-allowed opacity-50", size === "sm" && "btn-sm", className)}>
        Дууссан
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        add({ foodId: food.id, name: food.name, price: food.price, image: food.image }, quantity);
        setDone(true);
      }}
      className={cn("btn btn-line", size === "sm" && "btn-sm", className)}
    >
      {done ? (<><Check size={15} strokeWidth={1.75} />Нэмэгдлээ</>) : "Сагсанд нэмэх"}
    </button>
  );
}
