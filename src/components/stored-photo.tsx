"use client";

import Image, { type ImageLoaderProps } from "next/image";
import { photoWidthFor } from "@/lib/photo-widths";

/** /api/photos resizes, so the browser downloads only the size it shows. */
function photoLoader({ src, width }: ImageLoaderProps) {
  return `${src}?w=${photoWidthFor(width)}`;
}

/** A photo from object storage, filling its (relative, sized) parent. */
export function StoredPhoto({
  src,
  alt = "",
  sizes,
  className = "",
}: {
  src: string;
  alt?: string;
  sizes: string;
  className?: string;
}) {
  return (
    <Image src={src} alt={alt} fill sizes={sizes} loader={photoLoader} className={`object-cover ${className}`} />
  );
}
