type PageLoadingProps = {
  label?: string;
  /** Use when the loading state sits on a plain page without the app shell. */
  fullPage?: boolean;
};

/** Simple route-loading indicator shown while a server-rendered page streams. */
export function PageLoading({ label = "Loading…", fullPage = false }: PageLoadingProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={
        fullPage
          ? "flex min-h-screen flex-col items-center justify-center gap-3 bg-white px-6"
          : "flex min-h-[40vh] flex-col items-center justify-center gap-3 py-16"
      }
    >
      <div
        aria-hidden="true"
        className="size-10 animate-spin rounded-full border-[3px] border-ink-200 border-t-brand-600"
      />
      <p className="text-body-sm font-medium text-ink-600">{label}</p>
    </div>
  );
}
