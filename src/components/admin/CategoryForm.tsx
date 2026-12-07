"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import type { FormState } from "@/actions/admin";
import ImageField from "@/components/admin/ImageField";

type CategoryData = {
  id: string;
  name: string;
  description: string | null;
  image: string | null;
  isActive: boolean;
};

type Props = {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  initial?: CategoryData;
};

export default function CategoryForm({ action, initial }: Props) {
  const [state, formAction, pending] = useActionState(action, {});
  const [imageBusy, setImageBusy] = useState(false);

  return (
    <form action={formAction} className="glass max-w-2xl space-y-6 p-6 lg:p-8">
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
          maxLength={60}
        />
      </div>

      <div>
        <label htmlFor="description" className="mb-2 block text-sm">
          Тайлбар <span className="text-stone">(сонголтоор)</span>
        </label>
        <textarea
          id="description"
          name="description"
          className="field resize-none"
          rows={4}
          defaultValue={initial?.description ?? ""}
          maxLength={500}
        />
      </div>

      <ImageField
        initialSrc={initial?.image}
        alt={initial?.name ?? "Ангиллын зураг"}
        previewClassName="h-24 w-24"
        onBusyChange={setImageBusy}
      />

      <label className="flex items-center gap-3 text-sm">
        <input type="checkbox" name="isActive" defaultChecked={initial?.isActive ?? true} className="h-4 w-4" />
        Цэсэнд харагдах
      </label>

      {state.error && (
        <p role="alert" className="border border-clay/40 bg-clay/5 px-4 py-3 text-sm text-clay">
          {state.error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-4 border-t border-line pt-6">
        <button type="submit" className="btn btn-solid" disabled={pending || imageBusy}>
          {imageBusy ? "Зургийг бэлтгэж байна..." : pending ? "Хадгалж байна..." : initial ? "Хадгалах" : "Ангилал нэмэх"}
        </button>
        <Link href="/admin/categories" className="link-quiet text-sm">
          Болих
        </Link>
      </div>
    </form>
  );
}
