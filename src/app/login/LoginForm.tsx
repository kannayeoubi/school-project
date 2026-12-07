"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { cn } from "@/lib/utils";

type Mode = "login" | "register";

export default function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setBusy(true);

    try {
      if (mode === "register") {
        const response = await fetch("/api/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password }),
        });

        if (!response.ok) {
          const data = await response.json().catch(() => ({}));
          setError(data.error ?? "Бүртгүүлэхэд алдаа гарлаа");
          return;
        }
      }

      const result = await signIn("credentials", { redirect: false, email, password });
      if (result?.error) {
        setError(
          mode === "register"
            ? "Бүртгэл үүссэн ч нэвтрэхэд алдаа гарлаа. Дахин нэвтэрнэ үү."
            : "И-мэйл эсвэл нууц үг буруу байна"
        );
        return;
      }

      router.push(callbackUrl);
      router.refresh();
    } catch {
      setError("Сүлжээний алдаа гарлаа. Дахин оролдоно уу.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-12">
      <div
        className="grid grid-cols-2 gap-1 rounded-full border border-white/40 bg-white/30 p-1 backdrop-blur-md dark:border-white/10 dark:bg-white/[0.04]"
        role="tablist"
        aria-label="Нэвтрэх эсвэл бүртгүүлэх"
      >
        {(["login", "register"] as const).map((value) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={mode === value}
            onClick={() => {
              setMode(value);
              setError(null);
            }}
            className={cn(
              "rounded-full py-2.5 text-sm transition-colors",
              mode === value
                ? "bg-ink text-paper"
                : "text-stone hover:text-ink"
            )}
          >
            {value === "login" ? "Нэвтрэх" : "Бүртгүүлэх"}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        {mode === "register" && (
          <div>
            <label htmlFor="name" className="mb-2 block text-sm">
              Нэр
            </label>
            <input
              id="name"
              className="field"
              value={name}
              onChange={(event) => setName(event.target.value)}
              autoComplete="name"
              required
              minLength={2}
              maxLength={80}
            />
          </div>
        )}

        <div>
          <label htmlFor="email" className="mb-2 block text-sm">
            И-мэйл
          </label>
          <input
            id="email"
            type="email"
            className="field"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            required
          />
        </div>

        <div>
          <label htmlFor="password" className="mb-2 block text-sm">
            Нууц үг
          </label>
          <input
            id="password"
            type="password"
            className="field"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            required
            minLength={mode === "register" ? 8 : undefined}
            maxLength={72}
          />
          {mode === "register" && <p className="mt-2 text-[13px] text-stone">Дор хаяж 8 тэмдэгт.</p>}
        </div>

        {error && (
          <p role="alert" className="border border-clay/40 bg-clay/5 px-4 py-3 text-sm text-clay">
            {error}
          </p>
        )}

        <button type="submit" className="btn btn-solid w-full" disabled={busy}>
          {busy ? "Түр хүлээнэ үү..." : mode === "login" ? "Нэвтрэх" : "Бүртгүүлэх"}
        </button>
      </form>
    </div>
  );
}
