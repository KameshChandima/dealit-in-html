"use client";

import Image from "next/image";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

type ImageGalleryProps = {
  images: string[];
  alt: string;
};

const BLUR_DATA_URL =
  "data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA=";

export function ImageGallery({ images, alt }: ImageGalleryProps) {
  const [index, setIndex] = useState(0);
  const safeImages = images.length ? images : ["https://placehold.co/960x540?text=No+Image"];

  const current = safeImages[Math.min(index, safeImages.length - 1)];

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-xl border border-white/10 bg-black/20">
        <Image
          src={current}
          alt={alt}
          width={1280}
          height={768}
          className="h-72 w-full object-cover sm:h-96"
          priority
          placeholder="blur"
          blurDataURL={BLUR_DATA_URL}
        />
        {safeImages.length > 1 ? (
          <>
            <button
              type="button"
              onClick={() => setIndex((value) => (value - 1 + safeImages.length) % safeImages.length)}
              className="absolute left-2 top-1/2 -translate-y-1/2 rounded-md bg-black/50 p-1.5 text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setIndex((value) => (value + 1) % safeImages.length)}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md bg-black/50 p-1.5 text-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        ) : null}
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {safeImages.map((img, imgIndex) => (
          <button
            type="button"
            key={`${img}-${imgIndex}`}
            onClick={() => setIndex(imgIndex)}
            className={`overflow-hidden rounded-lg border ${imgIndex === index ? "border-cyan-400" : "border-white/20"}`}
          >
            <Image
              src={img}
              alt={`${alt} ${imgIndex + 1}`}
              width={96}
              height={64}
              className="h-16 w-24 object-cover"
              priority={false}
              loading="lazy"
            />
          </button>
        ))}
      </div>
    </div>
  );
}
