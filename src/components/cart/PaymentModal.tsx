"use client";

import { useEffect, useState } from "react";
import { Check, CreditCard, Lock, X } from "lucide-react";
import { formatPrice } from "@/lib/utils";

type Props = {
  open: boolean;
  total: number;
  onClose: () => void;
  onSuccess: () => void;
};

const DEMO_CARD = "4242 4242 4242 4242";
const DEMO_EXPIRY = "12/34";
const DEMO_CVC = "123";
const DEMO_HOLDER = "TEST USER";

function luhnValid(value: string) {
  let sum = 0;
  let double = false;
  for (let i = value.length - 1; i >= 0; i--) {
    let digit = Number(value[i]);
    if (double) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    double = !double;
  }
  return sum % 10 === 0;
}

function formatCardNumber(value: string) {
  return value
    .replace(/\D/g, "")
    .slice(0, 16)
    .replace(/(.{4})/g, "$1 ")
    .trim();
}

function formatExpiry(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
}

export default function PaymentModal({ open, total, onClose, onSuccess }: Props) {
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [holder, setHolder] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setProcessing(false);
    setDone(false);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !processing) onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, processing, onClose]);

  if (!open) return null;

  async function handlePay(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const digits = cardNumber.replace(/\D/g, "");
    if (digits.length !== 16 || !luhnValid(digits)) {
      setError("Картын дугаар буруу байна");
      return;
    }

    const match = expiry.match(/^(\d{2})\/(\d{2})$/);
    if (!match) {
      setError("Картын хугацааг MM/YY хэлбэрээр оруулна уу");
      return;
    }
    const month = Number(match[1]);
    const year = 2000 + Number(match[2]);
    if (month < 1 || month > 12 || new Date(year, month, 1) <= new Date()) {
      setError("Картын хугацаа хүчингүй байна");
      return;
    }

    if (!/^\d{3,4}$/.test(cvc)) {
      setError("CVC код 3-4 оронтой байна");
      return;
    }

    if (holder.trim().length < 2) {
      setError("Карт эзэмшигчийн нэрийг оруулна уу");
      return;
    }

    setProcessing(true);
    await new Promise((resolve) => setTimeout(resolve, 1200));
    setProcessing(false);
    setDone(true);
    await new Promise((resolve) => setTimeout(resolve, 500));
    onSuccess();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 backdrop-blur-sm sm:items-center"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !processing) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="payment-title"
        className="glass max-h-[92vh] w-full max-w-md overflow-y-auto p-6 lg:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-[12px] uppercase tracking-[0.16em] text-stone">
              <Lock size={13} strokeWidth={1.8} />
              Аюулгүй төлбөр
            </p>
            <h2 id="payment-title" className="mt-2 text-2xl">
              Төлбөр төлөх
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={processing}
            className="neu flex h-9 w-9 items-center justify-center rounded-full text-stone transition-colors hover:text-clay disabled:opacity-50"
            aria-label="Төлбөрийн цонхыг хаах"
          >
            <X size={17} strokeWidth={1.6} />
          </button>
        </div>

        <div className="glass-soft mt-5 flex items-baseline justify-between px-4 py-3">
          <span className="text-sm text-stone">Төлөх дүн</span>
          <span className="text-lg tabular-nums">{formatPrice(total)}</span>
        </div>

        {done ? (
          <div className="py-10 text-center">
            <span className="neu mx-auto flex h-16 w-16 items-center justify-center rounded-full text-emerald-600 dark:text-emerald-400">
              <Check size={28} strokeWidth={2} />
            </span>
            <p className="mt-5 font-serif text-xl">Төлбөр амжилттай</p>
            <p className="mt-2 text-sm text-stone">Захиалга бүртгэгдэж байна...</p>
          </div>
        ) : (
          <form onSubmit={handlePay} className="mt-6 space-y-4">
            <div>
              <label htmlFor="cardHolder" className="mb-1.5 block text-[13px]">
                Карт эзэмшигч
              </label>
              <input
                id="cardHolder"
                className="field"
                value={holder}
                onChange={(event) => setHolder(event.target.value)}
                placeholder="TEST USER"
                autoComplete="off"
                maxLength={80}
              />
            </div>

            <div>
              <label htmlFor="cardNumber" className="mb-1.5 block text-[13px]">
                Картын дугаар
              </label>
              <div className="relative">
                <input
                  id="cardNumber"
                  className="field pr-11 font-mono tracking-wider"
                  value={cardNumber}
                  onChange={(event) => setCardNumber(formatCardNumber(event.target.value))}
                  placeholder="4242 4242 4242 4242"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={19}
                />
                <CreditCard
                  size={18}
                  strokeWidth={1.5}
                  className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-stone"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="cardExpiry" className="mb-1.5 block text-[13px]">
                  Хугацаа
                </label>
                <input
                  id="cardExpiry"
                  className="field font-mono"
                  value={expiry}
                  onChange={(event) => setExpiry(formatExpiry(event.target.value))}
                  placeholder="MM/YY"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={5}
                />
              </div>
              <div>
                <label htmlFor="cardCvc" className="mb-1.5 block text-[13px]">
                  CVC
                </label>
                <input
                  id="cardCvc"
                  className="field font-mono"
                  value={cvc}
                  onChange={(event) => setCvc(event.target.value.replace(/\D/g, "").slice(0, 4))}
                  placeholder="123"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={4}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setCardNumber(DEMO_CARD);
                setExpiry(DEMO_EXPIRY);
                setCvc(DEMO_CVC);
                setHolder(DEMO_HOLDER);
                setError(null);
              }}
              className="text-[13px] text-stone underline decoration-line decoration-1 underline-offset-4 transition-colors hover:text-ink"
            >
              Туршилтын карт бөглөх
            </button>

            {error && (
              <p role="alert" className="border border-clay/40 bg-clay/5 px-4 py-3 text-sm text-clay">
                {error}
              </p>
            )}

            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-[12px] leading-relaxed text-amber-800 dark:text-amber-300">
              Туршилтын төлбөрийн горим. Бодит картын мэдээлэл оруулахгүй байна. Бүх мэдээлэл зөвхөн
              browser дотор үлдэнэ.
            </div>

            <button type="submit" className="btn btn-solid w-full" disabled={processing}>
              {processing ? "Төлбөр боловсруулж байна..." : `Төлбөр төлөх · ${formatPrice(total)}`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
