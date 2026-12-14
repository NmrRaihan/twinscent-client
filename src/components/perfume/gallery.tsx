"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";

export function Gallery({ images, alt }: { images: string[]; alt: string }) {
  const [index, setIndex] = useState(0);
  const list = images?.length ? images : [];
  return (
    <div>
      <div className="aspect-square overflow-hidden rounded-xl border bg-muted sm:aspect-[4/5]">
        {list.length ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={list[index]} alt={alt} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted-foreground"><Sparkles className="h-12 w-12" /></div>
        )}
      </div>
      {list.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-2">
          {list.map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show image ${i + 1}`}
              aria-current={i === index}
              className={`aspect-square overflow-hidden rounded-lg border-2 transition-colors ${i === index ? "border-gold" : "border-transparent opacity-70 hover:opacity-100"}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
