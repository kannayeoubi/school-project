"use client";

import { useTransition } from "react";

type Props = {
  action: (formData: FormData) => Promise<void>;
  id: string;
  confirmText: string;
  label?: string;
};

export default function DeleteButton({ action, id, confirmText, label = "Устгах" }: Props) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (!window.confirm(confirmText)) return;
        const formData = new FormData();
        formData.set("id", id);
        startTransition(async () => {
          await action(formData);
        });
      }}
      className="text-[13px] text-stone transition-colors hover:text-clay disabled:opacity-50"
    >
      {pending ? "Устгаж байна..." : label}
    </button>
  );
}
