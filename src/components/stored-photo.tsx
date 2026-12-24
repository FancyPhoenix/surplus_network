import Image from "next/image";

/**
 * A photo from object storage, filling its (relative, sized) parent.
 *
 * The src is a short-lived signed URL, different on every render, so it skips
 * the Next.js image optimizer (which could not cache it anyway).
 */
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
    <Image src={src} alt={alt} fill sizes={sizes} unoptimized className={`object-cover ${className}`} />
  );
}
