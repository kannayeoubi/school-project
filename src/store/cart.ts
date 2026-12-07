import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartLine = {
  foodId: string;
  name: string;
  price: number; // зөвхөн харуулахад. Checkout дээр backend дахин тооцно.
  image: string | null;
  quantity: number;
};

type CartState = {
  lines: CartLine[];
  add: (line: Omit<CartLine, "quantity">, quantity?: number) => void;
  setQuantity: (foodId: string, quantity: number) => void;
  remove: (foodId: string) => void;
  clear: () => void;
};

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      add: (line, quantity = 1) =>
        set((s) => {
          const found = s.lines.find((l) => l.foodId === line.foodId);
          if (found) {
            return {
              lines: s.lines.map((l) =>
                l.foodId === line.foodId ? { ...l, quantity: Math.min(l.quantity + quantity, 20) } : l
              ),
            };
          }
          return { lines: [...s.lines, { ...line, quantity }] };
        }),
      setQuantity: (foodId, quantity) =>
        set((s) => ({
          lines:
            quantity <= 0
              ? s.lines.filter((l) => l.foodId !== foodId)
              : s.lines.map((l) => (l.foodId === foodId ? { ...l, quantity: Math.min(quantity, 20) } : l)),
        })),
      remove: (foodId) => set((s) => ({ lines: s.lines.filter((l) => l.foodId !== foodId) })),
      clear: () => set({ lines: [] }),
    }),
    { name: "umanome-cart" }
  )
);

export const selectCount = (s: CartState) => s.lines.reduce((n, l) => n + l.quantity, 0);
