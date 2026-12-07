"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const MAX_DIMENSION = 1600;
const ACCEPTED = "image/jpeg,image/png,image/webp,image/avif,image/gif,image/heic,image/heif";

function isPreviewable(src?: string | null) {
  return Boolean(src && (src.startsWith("/") || /^https?:\/\//i.test(src)));
}

async function prepareImage(file: File): Promise<File> {
  if (file.type === "image/gif") {
    if (file.size > MAX_FILE_BYTES) throw new Error("GIF зургийн хэмжээ 5MB-аас бага байх ёстой");
    return file;
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("Энэ зургийн форматыг уншиж чадсангүй. JPG эсвэл PNG зураг сонгоно уу.");
  }

  try {
    const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
    const smallEnough = file.size <= 1.5 * 1024 * 1024;
    const keepOriginal =
      scale === 1 &&
      smallEnough &&
      ["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type);

    if (keepOriginal) return file;

    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));

    const context = canvas.getContext("2d");
    if (!context) throw new Error("Зургийг боловсруулж чадсангүй. Дахин оролдоно уу.");

    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
    if (!blob) throw new Error("Зургийг боловсруулж чадсангүй. Дахин оролдоно уу.");
    if (blob.size > MAX_FILE_BYTES) throw new Error("Зургийн хэмжээ 5MB-аас бага байх ёстой");

    return new File([blob], `${file.name.replace(/\.[^.]+$/, "")}.jpg`, {
      type: "image/jpeg",
      lastModified: Date.now(),
    });
  } finally {
    bitmap.close();
  }
}

type Props = {
  initialSrc?: string | null;
  alt: string;
  previewClassName?: string;
  onBusyChange?: (busy: boolean) => void;
  fileField?: string;
  pathField?: string;
  placeholder?: string;
};

export default function ImageField({
  initialSrc,
  alt,
  previewClassName = "h-28 w-24",
  onBusyChange,
  fileField = "imageFile",
  pathField = "image",
  placeholder = "/images/foods/example.jpg",
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const pathRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(isPreviewable(initialSrc) ? (initialSrc ?? null) : null);
  const [info, setInfo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!preview?.startsWith("blob:")) return;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  useEffect(() => {
    onBusyChange?.(busy);
  }, [busy, onBusyChange]);

  async function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setError(null);
    setInfo(null);
    if (!file) return;

    setBusy(true);
    try {
      const prepared = await prepareImage(file);
      const transfer = new DataTransfer();
      transfer.items.add(prepared);
      if (inputRef.current) inputRef.current.files = transfer.files;
      if (pathRef.current) pathRef.current.value = "";

      setPreview(URL.createObjectURL(prepared));
      setInfo(`${prepared.name} · ${Math.max(1, Math.round(prepared.size / 1024))} KB`);
    } catch (err) {
      if (inputRef.current) inputRef.current.value = "";
      setError(err instanceof Error ? err.message : "Зургийг бэлтгэж чадсангүй");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <span className="mb-2 block text-sm">Зураг</span>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        {preview && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={preview}
            alt={alt}
            className={cn("shrink-0 rounded-xl border border-line object-cover", previewClassName)}
          />
        )}
        <div className="flex-1 space-y-3">
          <div>
            <label htmlFor={fileField} className="mb-1 block text-[13px] text-stone">
              Зураг оруулах (том зураг автоматаар багасна)
            </label>
            <input
              ref={inputRef}
              id={fileField}
              name={fileField}
              type="file"
              accept={ACCEPTED}
              onChange={handleChange}
              className="block w-full text-sm text-stone file:mr-4 file:rounded-full file:border file:border-line file:bg-surface/80 file:px-3 file:py-2 file:text-sm file:text-ink hover:file:border-clay/50"
            />
          </div>
          <div>
            <label htmlFor={pathField} className="mb-1 block text-[13px] text-stone">
              Эсвэл зургийн зам / URL
            </label>
            <input
              ref={pathRef}
              id={pathField}
              name={pathField}
              className="field"
              defaultValue={initialSrc ?? ""}
              placeholder={placeholder}
              maxLength={500}
            />
          </div>

          {busy && <p className="text-[12px] text-stone">Зургийг бэлтгэж байна...</p>}
          {info && <p className="text-[12px] text-stone">{info}</p>}
          {error && (
            <p role="alert" className="text-[13px] text-clay">
              {error}
            </p>
          )}
          {!busy && !info && !error && (
            <p className="text-[12px] text-stone">Файл оруулбал замын талбарт давуу эрхтэй.</p>
          )}
        </div>
      </div>
    </div>
  );
}
