"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import AddToCartButton from "@/components/cart/AddToCartButton";

type Props = {
  food: { id: string; name: string; price: number; image: string | null; isAvailable: boolean };
};

export default function FoodOrderPanel({ food }: Props) {
  const [quantity, setQuantity] = useState(1);

  return (
    <div className="mt-10 flex flex-wrap items-center gap-4">
      {food.isAvailable && (
        <div className="neu flex items-center rounded-full">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="px-3 py-3 text-stone transition-colors hover:text-ink disabled:opacity-40"
            disabled={quantity <= 1}
            aria-label="Тоог хасах"
          >
            <Minus size={16} strokeWidth={1.5} />
          </button>
          <span className="w-10 text-center text-sm tabular-nums" aria-live="polite">
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(20, q + 1))}
            className="px-3 py-3 text-stone transition-colors hover:text-ink disabled:opacity-40"
            disabled={quantity >= 20}
            aria-label="Тоог нэмэх"
          >
            <Plus size={16} strokeWidth={1.5} />
          </button>
        </div>
      )}
      <AddToCartButton food={food} quantity={quantity} size="md" />
    </div>
  );
}
