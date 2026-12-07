import Link from "next/link";
import FoodImage from "@/components/ui/FoodImage";
import AddToCartButton from "@/components/cart/AddToCartButton";
import { formatPrice } from "@/lib/utils";

export type FoodCardData = {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string | null;
  isAvailable: boolean;
};

export default function FoodCard({ food }: { food: FoodCardData }) {
  return (
    <article className="glass-soft group flex h-full flex-col p-3">
      <Link href={`/menu/${food.id}`} className="block overflow-hidden rounded-xl">
        <FoodImage
          src={food.image}
          alt={food.name}
          className="aspect-[4/5] transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </Link>
      <div className="flex flex-1 flex-col px-2 pb-2 pt-4">
        <div className="flex items-baseline justify-between gap-4">
          <h3>
            <Link href={`/menu/${food.id}`}>{food.name}</Link>
          </h3>
          <p className="shrink-0 text-sm tabular-nums">{formatPrice(food.price)}</p>
        </div>
        <p className="mt-2 line-clamp-2 text-sm text-stone">{food.description}</p>
        <div className="mt-auto pt-5">
          <AddToCartButton food={food} />
        </div>
      </div>
    </article>
  );
}
