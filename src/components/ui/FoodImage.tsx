"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const FALLBACK_SRC = "/images/placeholder.jpg";

type Props = {
  src?: string | null;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
};

function isValidSrc(src?: string | null) {
  return Boolean(src && (src.startsWith("/") || /^https?:\/\//i.test(src)));
}

/** Зураггүй эсвэл ачаалагдахгүй бол нэгдсэн placeholder болон хоолны нэрийг харуулна. */
export default function FoodImage({ src, alt, className, sizes = "(min-width:1024px) 33vw, 100vw", priority }: Props) {
  const [failed, setFailed] = useState(false);
  const [fallbackFailed, setFallbackFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
    setFallbackFailed(false);
  }, [src]);

  const useFallback = !isValidSrc(src) || failed;
  const imageSrc = useFallback ? FALLBACK_SRC : (src as string);

  return (
    <div className={cn("relative overflow-hidden bg-sand", className)}>
      {!fallbackFailed && (
        <Image
          src={imageSrc}
          alt={useFallback ? "" : alt}
          fill
          sizes={sizes}
          priority={priority}
          className={cn("object-cover", useFallback && "opacity-85")}
          onError={() => {
            if (useFallback) setFallbackFailed(true);
            else setFailed(true);
          }}
        />
      )}
      {useFallback && (
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center p-4 text-center text-[12px] uppercase tracking-[0.14em] text-stone/70">
          {alt}
        </span>
      )}
    </div>
  );
}
