"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import type { FormState } from "@/actions/admin";
import ImageField from "@/components/admin/ImageField";

type CategoryOption = { id: string; name: string };

type FoodData = {
  id: string;
  name: string;
  description: string;
  price: number;
  categoryId: string;
  image: string | null;
  preparationTime: number;
  isAvailable: boolean;
};

type Props = {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  categories: CategoryOption[];
  initial?: FoodData;
};

export default function FoodForm({ action, categories, initial }: Props) {
  const [state, formAction, pending] = useActionState(action, {});
  const [imageBusy, setImageBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    const form = event.currentTarget;
    const value = (name: string) =>
      (form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value.trim() ??
      "";

    const fail = (message: string, fieldName: string) => {
      event.preventDefault();
      setFormError(message);
      (form.elements.namedItem(fieldName) as HTMLElement | null)?.focus();
    };

    if (imageBusy) {
      event.preventDefault();
      setFormError("Зургийг бэлтгэж байна. Түр хүлээнэ үү.");
      return;
    }

    const name = value("name");
    const categoryId = value("categoryId");
    const price = value("price");
    const preparationTime = value("preparationTime");
    const description = value("description");

    if (name.length < 2) return fail("Хоолны нэрээ оруулна уу", "name");
    if (!categoryId) return fail("Ангилал сонгоно уу", "categoryId");
    if (!/^\d+$/.test(price)) return fail("Үнээ зөвхөн тоогоор оруулна уу", "price");
    if (Number(price) > 10_000_000) return fail("Үнэ хэт өндөр байна", "price");
    if (!/^\d+$/.test(preparationTime) || Number(preparationTime) < 1) {
      return fail("Бэлтгэх хугацааг минутаар оруулна уу", "preparationTime");
    }
    if (Number(preparationTime) > 240) {
      return fail("Бэлтгэх хугацаа 240 минутаас их байж болохгүй", "preparationTime");
    }
    if (description.length < 10) return fail("Тайлбар дор хаяж 10 тэмдэгт байна", "description");

    setFormError(null);
  }

  return (
    <form action={formAction} className="glass max-w-2xl space-y-6 p-6 lg:p-8" noValidate onSubmit={handleSubmit}
      onChange={() => {
        if (formError) setFormError(null);
      }}
    >
      {initial && <input type="hidden" name="id" value={initial.id} />}

      <div>
        <label htmlFor="name" className="mb-2 block text-sm">
          Нэр
        </label>
        <input
          id="name"
          name="name"
          className="field"
          defaultValue={initial?.name}
          required
          minLength={2}
          maxLength={100}
        />
      </div>

      <div>
        <label htmlFor="categoryId" className="mb-2 block text-sm">
          Ангилал
        </label>
        <select
          id="categoryId"
          name="categoryId"
          className="field"
          defaultValue={initial?.categoryId ?? ""}
          required
        >
          <option value="" disabled>
            Ангилал сонгоно уу
          </option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="price" className="mb-2 block text-sm">
            Үнэ (₮)
          </label>
          <input
            id="price"
            name="price"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            className="field"
            defaultValue={String(initial?.price ?? 0)}
            onInput={(event) => {
              event.currentTarget.value = event.currentTarget.value.replace(/\D/g, "");
            }}
          />
        </div>

        <div>
          <label htmlFor="preparationTime" className="mb-2 block text-sm">
            Бэлтгэх хугацаа (минут)
          </label>
          <input
            id="preparationTime"
            name="preparationTime"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            className="field"
            defaultValue={String(initial?.preparationTime ?? 15)}
            onInput={(event) => {
              event.currentTarget.value = event.currentTarget.value.replace(/\D/g, "");
            }}
          />
        </div>
      </div>

      <ImageField
        initialSrc={initial?.image}
        alt={initial?.name ?? "Хоолны зураг"}
        previewClassName="h-28 w-24"
        onBusyChange={setImageBusy}
      />

      <div>
        <label htmlFor="description" className="mb-2 block text-sm">
          Тайлбар
        </label>
        <textarea
          id="description"
          name="description"
          className="field resize-none"
          rows={5}
          defaultValue={initial?.description}
          required
          minLength={10}
          maxLength={1000}
        />
      </div>

      <label className="flex items-center gap-3 text-sm">
        <input
          type="checkbox"
          name="isAvailable"
          defaultChecked={initial?.isAvailable ?? true}
          className="h-4 w-4"
        />
        Цэсэнд харагдах
      </label>

      {(formError || state.error) && (
        <p role="alert" className="border border-clay/40 bg-clay/5 px-4 py-3 text-sm text-clay">
          {formError ?? state.error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-4 border-t border-line pt-6">
        <button type="submit" className="btn btn-solid" disabled={pending || imageBusy}>
          {imageBusy ? "Зургийг бэлтгэж байна..." : pending ? "Хадгалж байна..." : initial ? "Хадгалах" : "Хоол нэмэх"}
        </button>
        <Link href="/admin/foods" className="link-quiet text-sm">
          Болих
        </Link>
      </div>
    </form>
  );
}
