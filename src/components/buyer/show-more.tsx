import Link from "next/link";

/** Adds one more page to a list that has more items. */
export function ShowMore({ href }: { href: string | null }) {
  if (!href) return null;
  return (
    <Link
      href={href}
      scroll={false}
      className="self-center rounded-btn border-[1.5px] border-brand-600 bg-white px-5 py-2.5 text-body-lg font-bold text-brand-700 hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
    >
      Show more
    </Link>
  );
}
